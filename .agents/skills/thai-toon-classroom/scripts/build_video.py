"""Master orchestrator for thai-stick-classroom.

Pipeline:
1. Generate Thai TTS + timeline.json + captions.ass (unless --skip-tts).
2. Synthesize procedural comedy SFX track synced to beat starts & outro.
3. Render Modular SVG Vector Rig frames via headless Chrome/Edge (render_frames.mjs).
4. Mix dialogue + SFX, burn Thai libass subtitles (zero floating vowels/tone marks),
   normalize loudness to -14 LUFS -> workspace/final_short.mp4.
5. Extract QA frames + contact sheet into workspace/qa/.
"""

from __future__ import annotations

import argparse
import json
import math
import random
import struct
import subprocess
import sys
import wave
from pathlib import Path

from pydub import AudioSegment

SCRIPT_DIR = Path(__file__).resolve().parent


def write_wav_samples(path: Path, samples: list[float], sr: int = 48000) -> AudioSegment:
    """Write normalized float samples (-1..1) to mono 16-bit WAV and load as AudioSegment."""
    buf = bytearray()
    for s in samples:
        clamped = max(-1.0, min(1.0, s))
        buf += struct.pack("<h", int(clamped * 32767))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(bytes(buf))
    return AudioSegment.from_wav(path)


def synth_sfx(name: str, tmp_dir: Path, sr: int = 48000) -> AudioSegment | None:
    """Zero-copyright procedural SFX synthesizer."""
    if not name or name == "none":
        return None
    out = tmp_dir / f"sfx_{name}.wav"
    rng = random.Random(42)

    if name == "whoosh":
        n = int(sr * 0.28)
        samples = []
        lp = 0.0
        for i in range(n):
            p = i / n
            env = math.sin(p * math.pi) ** 1.3
            alpha = 0.05 + 0.45 * math.sin(p * math.pi)
            noise = rng.uniform(-1, 1)
            lp = lp + alpha * (noise - lp)
            samples.append(lp * env * 0.9)
        return write_wav_samples(out, samples, sr)

    if name == "vine_boom":
        n = int(sr * 0.95)
        samples = []
        phase = 0.0
        for i in range(n):
            p = i / n
            freq = 128.0 * math.exp(-p * 3.1) + 38.0
            phase += 2 * math.pi * freq / sr
            env = math.exp(-p * 3.4) * (1.0 - math.exp(-p * 80.0))
            val = math.tanh(math.sin(phase) * 2.1) * env * 0.88
            samples.append(val)
        return write_wav_samples(out, samples, sr)

    if name == "whoosh_hit":
        w = synth_sfx("whoosh", tmp_dir, sr)
        b = synth_sfx("vine_boom", tmp_dir, sr)
        return (w or AudioSegment.silent(100)).overlay(b - 2, position=140)

    if name == "pop":
        n = int(sr * 0.12)
        samples = []
        phase = 0.0
        for i in range(n):
            p = i / n
            freq = 280.0 + 720.0 * p
            phase += 2 * math.pi * freq / sr
            env = math.sin(p * math.pi) ** 0.7
            samples.append(math.sin(phase) * env * 0.55)
        return write_wav_samples(out, samples, sr)

    if name == "record_scratch":
        n = int(sr * 0.36)
        samples = []
        phase = 0.0
        for i in range(n):
            p = i / n
            freq = 520.0 + 680.0 * math.sin(p * math.pi * 6.0)
            phase += 2 * math.pi * freq / sr
            env = (1.0 - p) * (1.0 - math.exp(-p * 50))
            samples.append((math.sin(phase) * 0.5 + rng.uniform(-0.35, 0.35)) * env * 0.7)
        return write_wav_samples(out, samples, sr)

    if name == "chalk_tap":
        n = int(sr * 0.07)
        samples = [
            (math.sin(2 * math.pi * 1200 * i / sr) * 0.4 + rng.uniform(-0.4, 0.4))
            * math.exp(-(i / n) * 9.0) * 0.45
            for i in range(n)
        ]
        return write_wav_samples(out, samples, sr)

    if name == "gasp":
        n = int(sr * 0.34)
        samples = []
        lp = 0.0
        for i in range(n):
            p = i / n
            env = math.sin(min(1.0, p * 1.15) * math.pi) ** 1.2
            alpha = 0.14 + 0.32 * p
            noise = rng.uniform(-1, 1)
            lp = lp + alpha * (noise - lp)
            tone = math.sin(2 * math.pi * (420.0 + 360.0 * p) * i / sr) * 0.18
            samples.append((lp * 0.8 + tone) * env * 0.85)
        return write_wav_samples(out, samples, sr)

    return None


def synth_classroom_ambience(dur_ms: int, tmp_dir: Path, sr: int = 48000) -> AudioSegment:
    """Generate a very subtle, non-distracting procedural classroom room tone."""
    out = tmp_dir / "ambience_classroom.wav"
    n = int(sr * (dur_ms / 1000.0))
    rng = random.Random(108)
    samples = []
    lp = 0.0
    for i in range(n):
        t = i / sr
        noise = rng.uniform(-1, 1)
        lp = lp + 0.025 * (noise - lp)
        # Gentle air-conditioning hum + slow breathing modulation
        hum = math.sin(2 * math.pi * 100.0 * t) * 0.08 + math.sin(2 * math.pi * 180.0 * t) * 0.03
        mod = 0.85 + 0.15 * math.sin(2 * math.pi * 0.22 * t)
        samples.append((lp * 0.55 + hum) * mod * 0.045)
    return write_wav_samples(out, samples, sr)


def build_sfx_track(timeline: dict, out_dir: Path, ambience: str = "none") -> Path:
    dur_ms = int(round(float(timeline["duration"]) * 1000)) + 200
    track = AudioSegment.silent(duration=dur_ms, frame_rate=48000).set_channels(1).set_sample_width(2)
    tmp_dir = out_dir / "_sfx_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    if ambience == "classroom":
        amb_seg = synth_classroom_ambience(dur_ms, tmp_dir)
        track = track.overlay(amb_seg)

    for b in timeline.get("beats", []):
        sfx_name = b.get("sfx", "none")
        seg = synth_sfx(sfx_name, tmp_dir)
        if seg is not None:
            pos_ms = max(0, int(round(float(b["start"]) * 1000)) - 60)
            track = track.overlay(seg - 2, position=pos_ms)

    outro = timeline.get("outro", {}) or {}
    if outro.get("type") == "zoom_freeze":
        seg = synth_sfx(outro.get("sfx", "vine_boom"), tmp_dir)
        if seg is not None:
            pos_ms = max(0, int(round(float(outro["start"]) * 1000)))
            track = track.overlay(seg, position=pos_ms)

    sfx_wav = out_dir / "sfx.wav"
    track.export(sfx_wav, format="wav")
    return sfx_wav


def synth_brand_outro_sfx(dur_sec: float, out_wav: Path, sr: int = 48000) -> Path:
    """Synthesize energetic electric school bell + chalk + rubber stamp + pop SFX."""
    n = max(1, int(round(sr * dur_sec)))
    buf = [0.0] * n

    def add_sample(idx: int, val: float) -> None:
        if 0 <= idx < n:
            buf[idx] += val

    def add_school_bell_burst(start_t: float, dur_t: float, gain_scale: float = 1.0) -> None:
        s0 = int(start_t * sr)
        length = int(dur_t * sr)
        partials = [
            (1480.0, 0.30),
            (2968.0, 0.24),
            (4180.0, 0.16),
            (5540.0, 0.10),
            (2217.0, 0.18),
            (3729.0, 0.12),
        ]
        hammer_hz = 32.0
        for i in range(length):
            t = i / sr
            phase = (t * hammer_hz) % 1.0
            strike = math.exp(-phase * 5.2) * 0.85 + 0.15
            attack = min(1.0, t / 0.008)
            release = min(1.0, (dur_t - t) / 0.16) if t > dur_t - 0.16 else 1.0
            env = attack * release * (0.78 + 0.22 * math.exp(-t * 2.5))
            wob = math.sin(2 * math.pi * 64.0 * t) * 18.0
            tone = sum(amp * math.sin(2 * math.pi * (f + wob * 0.12) * t) for f, amp in partials)
            tick = math.sin(i * 4.37) * math.exp(-phase * 42.0) * 0.18
            add_sample(s0 + i, (tone * strike + tick) * env * 0.56 * gain_scale)

    add_school_bell_burst(0.02, 0.34, gain_scale=1.0)
    add_school_bell_burst(0.32, 0.56, gain_scale=1.08)

    # Metallic sparkle tail under bell
    s_ring = int(0.45 * sr)
    for i in range(int(0.50 * sr)):
        t = i / sr
        env = math.exp(-t * 5.5) * min(1.0, t / 0.005)
        add_sample(s_ring + i, (0.16 * math.sin(2 * math.pi * 2093 * t) + 0.12 * math.sin(2 * math.pi * 2637 * t)) * env)

    # Chalk tap/stroke
    for start_t, dur_t in ((0.42, 0.09), (0.68, 0.24)):
        s0 = int(start_t * sr)
        length = int(dur_t * sr)
        for i in range(length):
            t = i / sr
            env = math.exp(-t * 28.0) if dur_t < 0.12 else (math.sin(math.pi * t / dur_t) ** 0.7) * 0.45
            nz = math.sin(i * 1.917) * math.cos(i * 0.431)
            tone = math.sin(2 * math.pi * (920 + 260 * math.sin(t * 45)) * t)
            add_sample(s0 + i, (0.55 * nz + 0.45 * tone) * env * 0.18)

    # Rubber stamp thud + confirmation ding
    s0 = int(1.22 * sr)
    for i in range(int(0.28 * sr)):
        t = i / sr
        f = 135.0 * math.exp(-t * 14.0) + 46.0
        env = math.exp(-t * 16.0) * min(1.0, t / 0.002)
        punch = math.sin(2 * math.pi * f * t) * env * 0.82
        snap = math.sin(i * 3.13) * math.exp(-t * 95.0) * 0.35
        add_sample(s0 + i, punch + snap)

    s1 = int(1.30 * sr)
    for i in range(int(0.55 * sr)):
        t = i / sr
        env = math.exp(-t * 5.8) * min(1.0, t / 0.004)
        ding = (0.34 * math.sin(2 * math.pi * 1046.5 * t) + 0.18 * math.sin(2 * math.pi * 1568 * t)) * env
        add_sample(s1 + i, ding)

    # CTA Pop
    s2 = int(1.84 * sr)
    for i in range(int(0.14 * sr)):
        t = i / sr
        f = 420.0 + 380.0 * (1 - math.exp(-t * 28.0))
        env = math.exp(-t * 26.0) * min(1.0, t / 0.003)
        add_sample(s2 + i, math.sin(2 * math.pi * f * t) * env * 0.38)

    peak = max((abs(x) for x in buf), default=1.0) or 1.0
    gain = 0.84 / peak
    write_wav_samples(out_wav, [x * gain for x in buf], sr)
    return out_wav


def render_and_append_brand_outro(
    main_mp4: Path,
    timeline: dict,
    sb_data: dict,
    out_dir: Path,
) -> float:
    """Render the 3s Chalkboard Bell & Stamp branding outro and concat onto main_mp4."""
    brand_tpl = SCRIPT_DIR / "brand_outro_template.html"
    if not brand_tpl.is_file():
        return 0.0

    default_cfg = {
        "enabled": True,
        "duration_sec": 3.0,
        "channel_name": "ห้องเรียนหรรษา",
        "badge_text": "กริ่งเลิกเรียนแล้ว!",
        "tagline": "ครูครับ… ผมมีคำถาม!",
        "stamp_text": "✓ ติดตาม!",
        "cta": "EP. หน้าจะโดนเรื่องอะไร?",
    }
    user_cfg = (sb_data.get("brand_outro") or {}) if isinstance(sb_data, dict) else {}
    cfg = {**default_cfg, **user_cfg}
    if not cfg.get("enabled", True):
        return 0.0

    dur_sec = max(2.0, float(cfg.get("duration_sec", 3.0)))
    width = int(timeline.get("width", 1080))
    height = int(timeline.get("height", 1920))
    fps = int(timeline.get("fps", 30))

    brand_tl = out_dir / "_brand_outro_timeline.json"
    brand_raw = out_dir / "_brand_outro_raw.mp4"
    brand_wav = out_dir / "_brand_outro_sfx.wav"
    brand_mp4 = out_dir / "_brand_outro.mp4"
    merged_mp4 = out_dir / "_final_with_brand.mp4"

    brand_tl.write_text(
        json.dumps(
            {
                "width": width,
                "height": height,
                "fps": fps,
                "duration": dur_sec,
                "brand_outro": cfg,
            },
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    synth_brand_outro_sfx(dur_sec, brand_wav, sr=48000)

    print(f"[Build] Rendering brand outro ({dur_sec:.1f}s) -> {brand_tpl.name}")
    subprocess.run(
        [
            "node",
            str(SCRIPT_DIR / "render_frames.mjs"),
            "--template", str(brand_tpl),
            "--timeline", str(brand_tl),
            "--out", str(brand_raw),
        ],
        check=True,
    )

    subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", str(brand_raw),
            "-i", str(brand_wav),
            "-filter_complex", "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]",
            "-map", "0:v", "-map", "[a]",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "19",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            "-shortest",
            str(brand_mp4),
        ],
        check=True,
    )

    subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", str(main_mp4),
            "-i", str(brand_mp4),
            "-filter_complex",
            "[0:v]setsar=1[v0];[1:v]setsar=1[v1];[v0][0:a][v1][1:a]concat=n=2:v=1:a=1[v][a]",
            "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "19",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            str(merged_mp4),
        ],
        check=True,
    )

    merged_mp4.replace(main_mp4)
    for tmp in (brand_tl, brand_raw, brand_wav, brand_mp4):
        tmp.unlink(missing_ok=True)
    return dur_sec


def compute_speech_levels(wav_path: Path, fps: int = 30) -> list[float]:
    """Compute normalized per-frame RMS amplitude (0..1) from dry dialogue WAV only."""
    if not wav_path.is_file():
        return []
    with wave.open(str(wav_path), "rb") as wf:
        sr = wf.getframerate()
        ch = wf.getnchannels()
        sw = wf.getsampwidth()
        raw = wf.readframes(wf.getnframes())
    if sw != 2 or not raw:
        return []
    total_samples = len(raw) // (2 * ch)
    samples = struct.unpack(f"<{len(raw)//2}h", raw)
    if ch > 1:
        samples = samples[::ch]
    hop = max(1, int(round(sr / fps)))
    rms_vals: list[float] = []
    for start in range(0, total_samples, hop):
        chunk = samples[start : start + hop]
        if not chunk:
            break
        mean_sq = sum(s * s for s in chunk) / len(chunk)
        rms_vals.append(math.sqrt(mean_sq) / 32768.0)
    if not rms_vals:
        return []
    # Use 95th percentile so a single shout doesn't flatten normal speech
    sorted_vals = sorted(rms_vals)
    ref = max(0.02, sorted_vals[min(len(sorted_vals) - 1, int(len(sorted_vals) * 0.95))])
    return [round(min(1.0, v / ref), 3) for v in rms_vals]


def ffmpeg_ass_filter_path(ass_path: Path) -> str:
    """Escape Windows path for ffmpeg libass filter."""
    s = str(ass_path.resolve()).replace("\\", "/")
    s = s.replace(":", r"\:")
    s = s.replace("'", r"\'")
    return s


def extract_qa_frames(video_path: Path, timeline: dict, qa_dir: Path) -> None:
    qa_dir.mkdir(parents=True, exist_ok=True)
    # Remove stale PNGs
    for old in qa_dir.glob("*.png"):
        old.unlink()

    width = int(timeline.get("width", 1080))
    height = int(timeline.get("height", 1920))
    is_landscape = width > height

    timestamps: list[tuple[str, float]] = []
    beat_reports: list[dict] = []
    dwell_alerts: list[dict] = []
    prev_cam = None
    camera_changes = 0

    for b in timeline.get("beats", []):
        st = float(b["start"])
        en = float(b.get("pause_end", b["end"]))
        dur = round(en - st, 3)
        mid = (float(b["speech_start"]) + float(b["speech_end"])) / 2.0
        timestamps.append((b["beat_id"], mid))

        cam = b.get("camera", "two_shot_right")
        if prev_cam is not None and cam != prev_cam:
            camera_changes += 1
        prev_cam = cam
        if dur > 3.5:
            dwell_alerts.append({"beat_id": b["beat_id"], "duration_sec": dur, "camera": cam})
        beat_reports.append(
            {
                "beat_id": b["beat_id"],
                "speaker": b.get("speaker"),
                "camera": cam,
                "duration_sec": dur,
                "tts_engine": b.get("tts_engine", timeline.get("engine", "unknown")),
            }
        )

    outro = timeline.get("outro", {}) or {}
    if outro.get("duration_sec", 0) > 0:
        timestamps.append(("outro", float(outro["start"]) + float(outro["duration_sec"]) * 0.55))

    extracted: list[Path] = []
    caption_crops: list[Path] = []
    # Crop subtitle safe-area band for 1x Thai vowel/tone-mark inspection
    crop_h = int(height * (0.28 if is_landscape else 0.24))
    crop_y = int(height * (0.70 if is_landscape else 0.66))
    for idx, (label, ts) in enumerate(timestamps[:8], start=1):
        out_png = qa_dir / f"qa_{idx:02d}_{label}.png"
        subprocess.run(
            [
                "ffmpeg", "-y", "-ss", f"{ts:.3f}", "-i", str(video_path),
                "-frames:v", "1", "-q:v", "2", str(out_png),
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=True,
        )
        extracted.append(out_png)
        if label != "outro":
            crop_png = qa_dir / f"_cap_{idx:02d}.png"
            subprocess.run(
                [
                    "ffmpeg", "-y", "-i", str(out_png),
                    "-vf", f"crop={width}:{crop_h}:0:{crop_y},scale={540 if not is_landscape else 640}:-1",
                    "-frames:v", "1", str(crop_png),
                ],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=False,
            )
            if crop_png.is_file():
                caption_crops.append(crop_png)

    # Stacked caption strip for instant Thai shaping & safe-area review
    if caption_crops:
        inputs = []
        for cp in caption_crops:
            inputs += ["-i", str(cp)]
        strip_png = qa_dir / "qa_captions_strip.png"
        if len(caption_crops) == 1:
            subprocess.run(["ffmpeg", "-y", "-i", str(caption_crops[0]), str(strip_png)],
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
        else:
            v_expr = "".join(f"[{i}:v]" for i in range(len(caption_crops))) + f"vstack=inputs={len(caption_crops)}[v]"
            subprocess.run(
                ["ffmpeg", "-y", *inputs, "-filter_complex", v_expr, "-map", "[v]", str(strip_png)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=False,
            )
        for cp in caption_crops:
            cp.unlink(missing_ok=True)

    # Contact sheet
    if extracted:
        cols = min(4, len(extracted))
        rows = math.ceil(len(extracted) / cols)
        sheet = qa_dir / "contact_sheet.png"
        tile_w, tile_h = (480, 270) if is_landscape else (270, 480)
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-i", str(video_path),
                "-vf", f"fps=0.65,scale={tile_w}:{tile_h},tile={cols}x{rows}",
                "-frames:v", "1", str(sheet),
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )

    motion_report = {
        "aspect_ratio": timeline.get("aspect_ratio", "16:9" if is_landscape else "9:16"),
        "duration_sec": timeline.get("duration"),
        "engine_used": timeline.get("engine", "unknown"),
        "model_used": timeline.get("model_used", "unknown"),
        "mixed_engines": bool(timeline.get("mixed_engines", False)),
        "simulated": bool(timeline.get("simulated", False)),
        "camera_changes": camera_changes,
        "dwell_alerts": dwell_alerts,
        "beats": beat_reports,
    }
    (qa_dir / "qa_motion_report.json").write_text(
        json.dumps(motion_report, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"[QA] Extracted {len(extracted)} frames + captions strip + motion report -> {qa_dir}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Thai classroom comedy short video.")
    parser.add_argument("--storyboard", required=True, help="Path to storyboard.json")
    parser.add_argument("--out-dir", default="workspace", help="Workspace output directory")
    parser.add_argument("--skip-tts", action="store_true", help="Reuse existing dialogue.wav & timeline.json")
    parser.add_argument("--skip-preflight", action="store_true", help="Skip preflight_check.py validation")
    parser.add_argument("--simulate", action="store_true", help="No-spend test mode (forces free edge-tts)")
    parser.add_argument("--allow-mixed-fallback", action="store_true", help="Allow per-beat fallback to edge-tts")
    parser.add_argument("--engine", choices=("auto", "gemini", "edge"), default="auto")
    parser.add_argument("--model", default="gemini-3.8-flash-tts")
    parser.add_argument("--font", default="Leelawadee UI")
    parser.add_argument("--ambience", choices=("none", "classroom"), default="none")
    parser.add_argument("--renderer", choices=("svg", "sprite", "auto"), default="sprite", help="Scene renderer template")
    parser.add_argument("--no-brand-outro", action="store_true", help="Disable the default 3s Chalkboard Bell & Stamp branding outro")
    args = parser.parse_args()

    sb_path = Path(args.storyboard).resolve()
    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    # 0. Preflight check (schema, sprites, font, pacing alerts)
    preflight_script = SCRIPT_DIR / "preflight_check.py"
    if not args.skip_preflight and preflight_script.is_file():
        subprocess.run(
            [
                sys.executable,
                str(preflight_script),
                "--storyboard", str(sb_path),
                "--renderer", args.renderer,
                "--font", args.font,
            ],
            check=True,
        )

    # 1. TTS + timeline + captions.ass
    if not args.skip_tts:
        cmd = [
            sys.executable,
            str(SCRIPT_DIR / "generate_thai_tts.py"),
            "--storyboard", str(sb_path),
            "--out-dir", str(out_dir),
            "--engine", args.engine,
            "--model", args.model,
            "--font", args.font,
        ]
        if args.simulate:
            cmd.append("--simulate")
        if args.allow_mixed_fallback:
            cmd.append("--allow-mixed-fallback")
        subprocess.run(cmd, check=True)
    else:
        print("[Build] Skipping TTS (--skip-tts)")

    timeline_path = out_dir / "timeline.json"
    dialogue_wav = out_dir / "dialogue.wav"
    ass_path = out_dir / "captions.ass"
    scene_raw = out_dir / "scene_raw.mp4"
    final_mp4 = out_dir / "final_short.mp4"

    timeline = json.loads(timeline_path.read_text(encoding="utf-8"))

    # 2. Procedural SFX (+ optional soft classroom ambience)
    sfx_wav = build_sfx_track(timeline, out_dir, ambience=args.ambience)

    # 3. Render deterministic scene template locked by --renderer (or storyboard "renderer")
    sb_data = json.loads(sb_path.read_text(encoding="utf-8")) if sb_path.is_file() else {}
    renderer = args.renderer if args.renderer != "auto" else sb_data.get("renderer", "sprite")
    if renderer == "svg" and (SCRIPT_DIR / "scene_template.html").is_file():
        tpl_path = SCRIPT_DIR / "scene_template.html"
    else:
        tpl_path = SCRIPT_DIR / "scene_sprite_template.html"

    # Attach dry-dialogue RMS speech_levels for sprite 3-state lip-sync (never uses SFX/ambience)
    render_tl_path = timeline_path
    if renderer == "sprite":
        speech_levels = compute_speech_levels(dialogue_wav, fps=int(timeline.get("fps", 30)))
        if speech_levels:
            render_tl = {**timeline, "speech_levels": speech_levels}
            render_tl_path = out_dir / "_render_timeline.json"
            render_tl_path.write_text(json.dumps(render_tl, ensure_ascii=False), encoding="utf-8")

    print(f"[Build] Renderer: {renderer} -> {tpl_path.name}")
    subprocess.run(
        [
            "node",
            str(SCRIPT_DIR / "render_frames.mjs"),
            "--template", str(tpl_path),
            "--timeline", str(render_tl_path),
            "--out", str(scene_raw),
        ],
        check=True,
    )
    if render_tl_path != timeline_path:
        render_tl_path.unlink(missing_ok=True)

    # 4. Burn Thai libass subtitles + mix dialogue/SFX + loudnorm (-14 LUFS)
    ass_escaped = ffmpeg_ass_filter_path(ass_path)
    filter_complex = (
        f"[0:v]ass='{ass_escaped}'[v];"
        f"[1:a][2:a]amix=inputs=2:duration=first:dropout_transition=0,"
        f"loudnorm=I=-14:TP=-1.5:LRA=11[a]"
    )
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", str(scene_raw),
            "-i", str(dialogue_wav),
            "-i", str(sfx_wav),
            "-filter_complex", filter_complex,
            "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "19",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            "-shortest",
            str(final_mp4),
        ],
        check=True,
    )
    print(f"[Build] Final video -> {final_mp4}")

    # 4b. Append default 3s Chalkboard Bell & Stamp branding outro (unless opted out)
    brand_dur = 0.0
    if not args.no_brand_outro:
        brand_dur = render_and_append_brand_outro(final_mp4, timeline, sb_data, out_dir)
        if brand_dur > 0:
            timeline["brand_outro_sec"] = brand_dur
            timeline["total_duration_with_brand"] = round(float(timeline.get("duration", 0)) + brand_dur, 3)

    # 5. QA Frame extraction
    extract_qa_frames(final_mp4, timeline, out_dir / "qa")
    if brand_dur > 0:
        qa_brand = out_dir / "qa" / "qa_brand_outro.png"
        brand_ts = float(timeline.get("duration", 0)) + brand_dur * 0.80
        subprocess.run(
            [
                "ffmpeg", "-y", "-ss", f"{brand_ts:.3f}", "-i", str(final_mp4),
                "-frames:v", "1", "-q:v", "2", str(qa_brand),
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )


if __name__ == "__main__":
    main()
