"""Multi-character Thai TTS + timeline.json + libass captions.ass generator.

Uses Gemini TTS (gemini-3.8-flash-tts) via v1beta Interactions API when a key
is present in GEMINI_API_KEY, GOOGLE_API_KEY, or a local Gemini_API_Key.txt.
Falls back automatically to edge-tts when no key is available or --engine edge.
"""

from __future__ import annotations

import argparse
import asyncio
import base64
import json
import os
import re
import subprocess
import time
from pathlib import Path

from pydub import AudioSegment
from pydub.silence import detect_leading_silence

GEMINI_VOICES = {
    "teacher": "Charon",
    "student": "Puck",
    "student_1": "Puck",
    "student_2": "Fenrir",
    "classmate": "Kore",
}

EXPRESSION_STYLES = {
    "neutral": "natural, clear conversational Thai tone",
    "stern": "stern yet funny exasperated Thai male teacher tone",
    "annoyed": "mildly annoyed, deadpan sighing tone",
    "smile": "warm, friendly, slightly amused tone",
    "happy": "energetic, excited, cheerful tone",
    "confused": "genuinely puzzled and questioning tone",
    "shocked": "sudden stunned disbelief, dramatic loud gasp",
    "deadpan": "flat, dry, deadpan comedic delivery",
    "innocent": "innocent, polite, slightly clueless schoolboy tone",
    "nervous_sweat": "nervous, hesitant, sweating schoolboy voice",
    "side_eye": "skeptical, reluctant, mildly panicked voice",
    "squint_tired": "confused, overthinking, genuinely baffled student tone",
    "sad": "whiny, pleading, innocent sad student voice",
}

EDGE_THAI_VOICES = {
    "teacher": ("th-TH-NiwatNeural", "-4Hz", "+0%"),
    "student": ("th-TH-NiwatNeural", "+22Hz", "+4%"),
    "student_1": ("th-TH-NiwatNeural", "+22Hz", "+4%"),
    "student_2": ("th-TH-NiwatNeural", "+14Hz", "+2%"),
    "classmate": ("th-TH-PremwadeeNeural", "+8Hz", "+2%"),
}


def load_gemini_api_key(start_dir: Path | None = None) -> str | None:
    """Resolve Gemini API key from env vars or local Gemini_API_Key.txt."""
    for env_name in ("GEMINI_API_KEY", "GOOGLE_API_KEY"):
        val = os.getenv(env_name, "").strip()
        if val:
            return val

    search_roots = [Path.cwd()]
    if start_dir is not None:
        search_roots.append(start_dir.resolve())

    checked: set[Path] = set()
    for root in search_roots:
        for candidate_dir in (root, *root.parents[:3]):
            key_file = candidate_dir / "Gemini_API_Key.txt"
            if key_file in checked:
                continue
            checked.add(key_file)
            if key_file.is_file():
                raw = key_file.read_text(encoding="utf-8").strip()
                if raw:
                    return raw.split("=")[-1].strip().strip("\"'") if "=" in raw else raw
    return None


def segment_thai_words(text: str) -> list[str]:
    """Split Thai/English text into word tokens using pythainlp or Node Intl.Segmenter."""
    try:
        from pythainlp.tokenize import word_tokenize  # type: ignore

        tokens = [t for t in word_tokenize(text, engine="newmm") if t.strip()]
        if tokens:
            return tokens
    except Exception:
        pass

    try:
        js = (
            "const fs=require('fs');"
            "const t=fs.readFileSync(0,'utf8');"
            "const s=new Intl.Segmenter('th',{granularity:'word'});"
            "console.log(JSON.stringify([...s.segment(t)].map(x=>x.segment)));"
        )
        proc = subprocess.run(
            ["node", "-e", js],
            input=text,
            text=True,
            capture_output=True,
            encoding="utf-8",
            timeout=5,
            check=True,
        )
        tokens = json.loads(proc.stdout.strip())
        if tokens:
            return tokens
    except Exception:
        pass

    return re.findall(r"\S+", text)


def wrap_thai_phrase(text: str, max_chars_per_line: int = 24) -> str:
    """Wrap Thai text cleanly at word boundaries into 1-2 balanced ASS lines.

    Keeps trailing punctuation (!, ?, …, .) glued to the preceding word so it
    never wraps onto an orphan line by itself.
    """
    clean = " ".join(text.strip().split())
    if len(clean) <= max_chars_per_line:
        return clean

    raw_tokens = segment_thai_words(clean)
    # Glue standalone punctuation tokens onto the previous token
    tokens: list[str] = []
    for tok in raw_tokens:
        if tokens and tok.strip() and all(ch in "!?….,;:)\"'" for ch in tok.strip()):
            tokens[-1] += tok
        else:
            tokens.append(tok)

    lines: list[str] = []
    cur = ""
    for tok in tokens:
        if cur and len(cur + tok) > max_chars_per_line and not tok.isspace():
            lines.append(cur.strip())
            cur = tok.lstrip()
        else:
            cur += tok
    if cur.strip():
        lines.append(cur.strip())

    if len(lines) <= 2:
        return r"\N".join(lines)

    # Merge into 2 balanced lines if 3+ short lines happened
    mid = max(1, len(lines) // 2)
    return " ".join(lines[:mid]) + r"\N" + " ".join(lines[mid:])


def ass_time(sec: float) -> str:
    """Format seconds as ASS timestamp H:MM:SS.cc."""
    sec = max(0.0, sec)
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    cs = int(round((sec - int(sec)) * 100))
    if cs >= 100:
        cs -= 100
        s += 1
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def ass_escape(text: str) -> str:
    return text.replace("{", r"\{").replace("}", r"\}")


def trim_silence_bounds(seg: AudioSegment, thresh_db: float = -42.0) -> tuple[AudioSegment, int, int]:
    """Detect leading/trailing silence and trim gently while keeping crisp attacks."""
    lead = detect_leading_silence(seg, silence_threshold=thresh_db, chunk_size=10)
    trail = detect_leading_silence(seg.reverse(), silence_threshold=thresh_db, chunk_size=10)
    start_ms = max(0, lead - 40)
    end_ms = max(start_ms + 120, len(seg) - max(0, trail - 60))
    trimmed = seg[start_ms:end_ms]
    speech_lead = max(0, lead - start_ms)
    speech_len = max(100, len(trimmed) - max(0, trail - 60))
    return trimmed, speech_lead, speech_len


def synth_gemini_beat(
    client,
    model: str,
    text: str,
    voice: str,
    style: str,
    out_wav: Path,
) -> AudioSegment:
    """Call Gemini 3.8 TTS via v1beta Interactions API and save WAV."""
    last_err: Exception | None = None
    for attempt in range(3):
        try:
            interaction = client.interactions.create(
                model=model,
                input=[
                    {
                        "type": "text",
                        "text": text,
                    }
                ],
                response_modalities=["audio"],
                generation_config={
                    "speech_config": [
                        {
                            "voice": voice,
                            "language": "th",
                        }
                    ]
                },
                timeout=30,
            )
            audio_b64 = None
            mime = "audio/wav"

            # Modern SDK (gemini-3.8-flash-tts) exposes interaction.output_audio
            out_audio = getattr(interaction, "output_audio", None)
            if out_audio is not None and getattr(out_audio, "data", None):
                audio_b64 = out_audio.data
                mime = getattr(out_audio, "mime_type", mime) or mime

            # Fallback: check steps[].content[]
            if not audio_b64:
                for step in getattr(interaction, "steps", []) or []:
                    for item in getattr(step, "content", []) or []:
                        if getattr(item, "data", None):
                            audio_b64 = item.data
                            mime = getattr(item, "mime_type", mime) or mime
                            break
                    if audio_b64:
                        break

            # Fallback: legacy outputs[]
            if not audio_b64:
                for out in getattr(interaction, "outputs", []) or []:
                    if getattr(out, "type", None) == "audio" and getattr(out, "data", None):
                        audio_b64 = out.data
                        mime = getattr(out, "mime_type", mime) or mime
                        break

            if not audio_b64:
                raise RuntimeError("Gemini TTS response contained no audio output.")
            raw = base64.b64decode(audio_b64) if isinstance(audio_b64, str) else bytes(audio_b64)
            if raw[:4] == b"RIFF":
                out_wav.write_bytes(raw)
                seg = AudioSegment.from_file(out_wav)
            elif "pcm" in mime.lower() or "l16" in mime.lower():
                seg = AudioSegment(
                    data=raw,
                    sample_width=2,
                    frame_rate=24000,
                    channels=1,
                )
                seg.export(out_wav, format="wav")
            else:
                out_wav.write_bytes(raw)
                seg = AudioSegment.from_file(out_wav)
            return seg.set_frame_rate(48000).set_channels(1).set_sample_width(2)
        except Exception as exc:
            last_err = exc
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Gemini TTS failed after 3 attempts: {last_err}") from last_err


def synth_gemini_generate_content(
    client,
    model: str,
    text: str,
    voice: str,
    style: str,
    out_wav: Path,
    max_attempts: int = 4,
) -> AudioSegment:
    """Call Gemini TTS via generate_content with retries and None-content guards."""
    from google.genai import types  # type: ignore

    last_err: Exception | None = None
    for attempt in range(max_attempts):
        try:
            response = client.models.generate_content(
                model=model,
                contents=f"Read this Thai dialogue aloud naturally with {style}. Output speech only, do not add extra words:\n{text}",
                config=types.GenerateContentConfig(
                    response_modalities=["AUDIO"],
                    speech_config=types.SpeechConfig(
                        voice_config=types.VoiceConfig(
                            prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=voice)
                        )
                    ),
                ),
            )
            candidates = getattr(response, "candidates", None) or []
            if not candidates or getattr(candidates[0], "content", None) is None:
                raise RuntimeError("Empty candidate/content returned by Gemini TTS.")
            parts = getattr(candidates[0].content, "parts", None) or []
            for part in parts:
                inline = getattr(part, "inline_data", None)
                if inline and getattr(inline, "data", None):
                    raw = inline.data
                    if isinstance(raw, str):
                        raw = base64.b64decode(raw)
                    mime = getattr(inline, "mime_type", "") or ""
                    if "pcm" in mime.lower() or "l16" in mime.lower() or not mime:
                        seg = AudioSegment(data=raw, sample_width=2, frame_rate=24000, channels=1)
                        seg.export(out_wav, format="wav")
                    else:
                        out_wav.write_bytes(raw)
                        seg = AudioSegment.from_file(out_wav)
                    return seg.set_frame_rate(48000).set_channels(1).set_sample_width(2)
            raise RuntimeError("No audio inline_data returned by generate_content.")
        except Exception as exc:
            last_err = exc
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Gemini generate_content TTS failed after {max_attempts} attempts: {last_err}") from last_err


async def synth_edge_beat(text: str, voice: str, pitch: str, rate: str, out_mp3: Path) -> AudioSegment:
    import edge_tts  # type: ignore

    comm = edge_tts.Communicate(text=text, voice=voice, pitch=pitch, rate=rate)
    await comm.save(str(out_mp3))
    seg = AudioSegment.from_file(out_mp3)
    return seg.set_frame_rate(48000).set_channels(1).set_sample_width(2)


ASPECT_PRESETS = {
    "9:16": {
        "width": 1080,
        "height": 1920,
        "font_default": 62,
        "font_punch": 76,
        "margin_v_default": 340,
        "margin_v_punch": 330,
        "margin_lr": 64,
        "max_chars_default": 23,
        "max_chars_punch": 18,
    },
    "16:9": {
        "width": 1920,
        "height": 1080,
        "font_default": 52,
        "font_punch": 64,
        "margin_v_default": 90,
        "margin_v_punch": 84,
        "margin_lr": 110,
        "max_chars_default": 42,
        "max_chars_punch": 32,
    },
}


def write_ass(
    captions: list[dict],
    out_path: Path,
    font_name: str = "Leelawadee UI",
    aspect_ratio: str = "9:16",
) -> None:
    """Write a crisp libass subtitle file optimized for 9:16 or 16:9 video."""
    p = ASPECT_PRESETS.get(aspect_ratio, ASPECT_PRESETS["9:16"])
    header = f"""[Script Info]
Title: Thai Classroom Captions ({aspect_ratio})
ScriptType: v4.00+
PlayResX: {p["width"]}
PlayResY: {p["height"]}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,{font_name},{p["font_default"]},&H00FFFFFF,&H0000FFFF,&H00141418,&H64000000,-1,0,0,0,100,100,0,0,1,5.5,2.5,2,{p["margin_lr"]},{p["margin_lr"]},{p["margin_v_default"]},1
Style: Punch,{font_name},{p["font_punch"]},&H0000E5FF,&H00FFFFFF,&H00141418,&H64000000,-1,0,0,0,100,100,0,0,1,7,3,2,{p["margin_lr"]},{p["margin_lr"]},{p["margin_v_punch"]},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header]
    for cap in captions:
        st = ass_time(cap["start"])
        en = ass_time(cap["end"])
        style = cap.get("ass_style", "Default")
        max_chars = p["max_chars_default"] if style == "Default" else p["max_chars_punch"]
        txt = ass_escape(wrap_thai_phrase(cap["text"], max_chars_per_line=max_chars))
        lines.append(f"Dialogue: 0,{st},{en},{style},{cap.get('speaker','')},0,0,0,,{txt}\n")
    out_path.write_text("".join(lines), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate Thai multi-character TTS and libass captions.")
    parser.add_argument("--storyboard", required=True, help="Path to storyboard.json")
    parser.add_argument("--out-dir", default="workspace", help="Output directory")
    parser.add_argument("--engine", choices=("auto", "gemini", "edge"), default="auto")
    parser.add_argument("--model", default="gemini-3.8-flash-tts")
    parser.add_argument("--font", default="Leelawadee UI")
    parser.add_argument("--reuse-cached", action="store_true", help="Reuse existing beat WAV files in _tts_tmp")
    parser.add_argument(
        "--simulate",
        action="store_true",
        help="No-spend test mode: forces free edge-tts across all beats and marks simulated=true",
    )
    parser.add_argument(
        "--allow-mixed-fallback",
        action="store_true",
        help="Allow falling back to edge-tts per beat if Gemini fails (disabled by default for voice continuity)",
    )
    args = parser.parse_args()

    sb_path = Path(args.storyboard).resolve()
    out_dir = Path(args.out_dir).resolve()
    tmp_dir = out_dir / "_tts_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    sb = json.loads(sb_path.read_text(encoding="utf-8"))
    beats = sb.get("beats", [])
    if not beats:
        raise ValueError("storyboard.json must contain a non-empty 'beats' list.")

    aspect_ratio = sb.get("aspect_ratio", "9:16")
    if aspect_ratio not in ASPECT_PRESETS:
        raise ValueError(f"Unsupported aspect_ratio {aspect_ratio!r} (expected '9:16' or '16:9').")
    preset = ASPECT_PRESETS[aspect_ratio]

    api_key = None if args.simulate else load_gemini_api_key(sb_path.parent)
    effective_engine_arg = "edge" if args.simulate else args.engine
    use_gemini = effective_engine_arg == "gemini" or (effective_engine_arg == "auto" and bool(api_key))

    client = None
    active_engine = "edge"
    if use_gemini and api_key:
        try:
            from google import genai  # type: ignore

            client = genai.Client(api_key=api_key, http_options={"api_version": "v1beta"})
            active_engine = "gemini"
        except Exception as exc:
            if effective_engine_arg == "gemini":
                raise
            print(f"[TTS] Could not initialize google-genai ({exc}); using edge-tts for entire episode.")
    elif effective_engine_arg == "gemini":
        raise RuntimeError("GEMINI_API_KEY / GOOGLE_API_KEY not found locally.")

    model_used = args.model if active_engine == "gemini" else "edge-tts"
    sim_tag = " [SIMULATE: no-spend]" if args.simulate else ""
    print(f"[TTS] Engine: {active_engine} | Model: {model_used} | Ratio: {aspect_ratio}{sim_tag}")

    combined = AudioSegment.silent(duration=180, frame_rate=48000).set_channels(1).set_sample_width(2)
    timeline: list[dict] = []
    captions: list[dict] = []

    cursor_ms = len(combined)
    for idx, beat in enumerate(beats):
        beat_id = beat.get("id", f"b{idx+1}")
        speaker = beat.get("speaker", "teacher")
        text = beat.get("text", "").strip()
        expr = beat.get(
            "teacher_expression" if speaker == "teacher" else "student_expression",
            beat.get("expression", "neutral"),
        )
        style = beat.get("style") or EXPRESSION_STYLES.get(expr, EXPRESSION_STYLES["neutral"])
        pause_after_ms = int(beat.get("pause_after_ms", 260))

        seg: AudioSegment | None = None
        beat_engine = "edge"
        if active_engine == "gemini" and client is not None:
            voice = beat.get("gemini_voice") or GEMINI_VOICES.get(speaker, "Charon")
            beat_wav = tmp_dir / f"{beat_id}.wav"
            if args.reuse_cached and beat_wav.is_file() and beat_wav.stat().st_size > 4000:
                seg = AudioSegment.from_file(beat_wav).set_frame_rate(48000).set_channels(1).set_sample_width(2)
                beat_engine = f"gemini:{args.model}:cached"
                print(f"[TTS] Beat {beat_id}: reused cached {beat_wav.name}", flush=True)
            elif "2.5" in args.model:
                seg = synth_gemini_generate_content(client, args.model, text, voice, style, beat_wav, max_attempts=4)
                beat_engine = f"gemini:{args.model}"
                print(f"[TTS] Beat {beat_id}: generated {beat_wav.name} via {args.model}", flush=True)
            else:
                try:
                    seg = synth_gemini_beat(client, args.model, text, voice, style, beat_wav)
                    beat_engine = f"gemini:{args.model}"
                except Exception as e1:
                    try:
                        fb_model = "gemini-2.5-flash-preview-tts" if "3.8" in args.model else args.model
                        seg = synth_gemini_generate_content(client, fb_model, text, voice, style, beat_wav, max_attempts=4)
                        beat_engine = f"gemini:{fb_model}"
                        print(f"[TTS] Beat {beat_id}: used generate_content ({fb_model})")
                    except Exception as e2:
                        if not args.allow_mixed_fallback:
                            raise RuntimeError(
                                f"Voice continuity guard stopped on beat {beat_id}: Gemini TTS failed "
                                f"({e1} / {e2}). Re-run with --engine edge for a consistent Edge voice track, "
                                f"or --allow-mixed-fallback to mix engines intentionally."
                            ) from e2
                        print(f"[TTS] WARN Beat {beat_id}: Gemini failed ({e1} / {e2}); mixed fallback to edge-tts.")

        if seg is None:
            voice_name, pitch, rate = EDGE_THAI_VOICES.get(speaker, EDGE_THAI_VOICES["teacher"])
            beat_mp3 = tmp_dir / f"{beat_id}.mp3"
            seg = asyncio.run(synth_edge_beat(text, voice_name, pitch, rate, beat_mp3))
            beat_engine = "edge"

        trimmed, speech_lead, speech_len = trim_silence_bounds(seg)
        # Subtle volume normalization per beat
        target_dbfs = -16.0
        if trimmed.dBFS != float("-inf"):
            trimmed = trimmed.apply_gain(target_dbfs - trimmed.dBFS)

        start_ms = cursor_ms
        speech_start_ms = start_ms + speech_lead
        speech_end_ms = min(start_ms + len(trimmed), speech_start_ms + speech_len)
        end_ms = start_ms + len(trimmed)

        combined += trimmed
        combined += AudioSegment.silent(duration=pause_after_ms, frame_rate=48000).set_channels(1).set_sample_width(2)
        cursor_ms = len(combined)

        is_punch = expr == "shocked" or beat.get("camera") == "teacher_shock_zoom"
        tl_entry = {
            "beat_id": beat_id,
            "speaker": speaker,
            "camera": beat.get("camera", "two_shot_right"),
            "teacher_pose": beat.get("teacher_pose", "idle"),
            "teacher_expression": beat.get("teacher_expression", "neutral"),
            "student_pose": beat.get("student_pose", "sit_idle"),
            "student_expression": beat.get("student_expression", "neutral"),
            "class_reaction": beat.get("class_reaction", "look"),
            "fx": beat.get("fx", "none"),
            "sfx": beat.get("sfx", "none"),
            "text": text,
            "start": round(start_ms / 1000.0, 3),
            "speech_start": round(speech_start_ms / 1000.0, 3),
            "speech_end": round(speech_end_ms / 1000.0, 3),
            "end": round(end_ms / 1000.0, 3),
            "pause_end": round(cursor_ms / 1000.0, 3),
            "tts_engine": beat_engine,
        }
        timeline.append(tl_entry)
        captions.append(
            {
                "beat_id": beat_id,
                "speaker": speaker,
                "text": text,
                "start": round(speech_start_ms / 1000.0, 3),
                "end": round((speech_end_ms + min(pause_after_ms, 180)) / 1000.0, 3),
                "ass_style": "Punch" if is_punch else "Default",
            }
        )
        print(f"  [{beat_id}] {speaker:<8} {tl_entry['start']:.2f}s–{tl_entry['end']:.2f}s | {text}")

    # Outro freeze-frame extension
    outro = sb.get("outro", {}) or {}
    outro_type = outro.get("type", "zoom_freeze")
    outro_dur = float(outro.get("duration_sec", 2.4))
    if outro_type != "none" and outro_dur > 0:
        outro_start = round(len(combined) / 1000.0, 3)
        combined += AudioSegment.silent(duration=int(round(outro_dur * 1000)), frame_rate=48000).set_channels(1).set_sample_width(2)
        outro_end = round(len(combined) / 1000.0, 3)
        outro_cap = (outro.get("caption") or "").strip()
        if outro_cap:
            captions.append(
                {
                    "beat_id": "outro",
                    "speaker": outro.get("target", "teacher"),
                    "text": outro_cap,
                    "start": outro_start,
                    "end": round(outro_end - 0.15, 3),
                    "ass_style": "Punch",
                }
            )
    else:
        outro_start = round(len(combined) / 1000.0, 3)
        outro_end = outro_start

    dialogue_wav = out_dir / "dialogue.wav"
    combined.export(dialogue_wav, format="wav")

    base_engines = {str(b.get("tts_engine", "")).split(":")[0] for b in timeline if b.get("tts_engine")}
    voices_used = {
        b["speaker"]: (
            (b.get("gemini_voice") or GEMINI_VOICES.get(b["speaker"], "Charon"))
            if str(b.get("tts_engine", "")).startswith("gemini")
            else EDGE_THAI_VOICES.get(b["speaker"], EDGE_THAI_VOICES["teacher"])[0]
        )
        for b in timeline
    }

    timeline_obj = {
        "title": sb.get("title", ""),
        "board_text": sb.get("board_text", ""),
        "teacher_shirt_color": sb.get("teacher_shirt_color", "#3B5B8C"),
        "aspect_ratio": aspect_ratio,
        "fps": 30,
        "width": preset["width"],
        "height": preset["height"],
        "duration": round(len(combined) / 1000.0, 3),
        "engine": active_engine,
        "model_used": model_used,
        "voices_used": voices_used,
        "font_used": args.font,
        "mixed_engines": len(base_engines) > 1,
        "simulated": bool(args.simulate),
        "beats": timeline,
        "outro": {
            "type": outro_type,
            "target": outro.get("target", "teacher"),
            "start": outro_start,
            "end": outro_end,
            "duration_sec": round(outro_end - outro_start, 3),
            "sfx": outro.get("sfx", "vine_boom"),
        },
    }

    (out_dir / "timeline.json").write_text(
        json.dumps(timeline_obj, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (out_dir / "captions.json").write_text(
        json.dumps(captions, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    write_ass(captions, out_dir / "captions.ass", font_name=args.font, aspect_ratio=aspect_ratio)
    print(f"[TTS] Wrote {dialogue_wav}, timeline.json ({timeline_obj['duration']:.2f}s), captions.ass")


if __name__ == "__main__":
    main()
