"""Optional post-approval thumbnail generator for Thai classroom shorts.

Extracts a peak frame from final_short.mp4 (or scene_raw.mp4) and burns a bold
Thai title banner via ffmpeg libass (proper HarfBuzz shaping, zero floating vowels).
"""

from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path


def ffmpeg_ass_filter_path(ass_path: Path) -> str:
    s = str(ass_path.resolve()).replace("\\", "/")
    s = s.replace(":", r"\:")
    s = s.replace("'", r"\'")
    return s


def pick_best_timestamp(timeline: dict, explicit_sec: float | None = None) -> float:
    if explicit_sec is not None:
        return max(0.0, explicit_sec)
    outro = timeline.get("outro", {}) or {}
    if outro.get("type") == "zoom_freeze" and float(outro.get("duration_sec", 0)) > 0:
        return float(outro["start"]) + float(outro["duration_sec"]) * 0.45
    beats = timeline.get("beats", [])
    if beats:
        last = beats[-1]
        return (float(last["speech_start"]) + float(last["speech_end"])) / 2.0
    return 1.0


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate a 9:16 or 16:9 thumbnail with Thai libass text.")
    parser.add_argument("--video", required=True, help="Path to scene_raw.mp4 or final_short.mp4")
    parser.add_argument("--timeline", required=True, help="Path to timeline.json")
    parser.add_argument("--out", default="thumbnail.png", help="Output PNG path")
    parser.add_argument("--title", default=None, help="Override headline text")
    parser.add_argument("--time", type=float, default=None, help="Timestamp in seconds")
    parser.add_argument("--font", default="Leelawadee UI")
    args = parser.parse_args()

    video_path = Path(args.video).resolve()
    timeline_path = Path(args.timeline).resolve()
    out_path = Path(args.out).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)

    timeline = json.loads(timeline_path.read_text(encoding="utf-8"))
    width = int(timeline.get("width", 1080))
    height = int(timeline.get("height", 1920))
    is_landscape = width > height
    ts = pick_best_timestamp(timeline, args.time)
    title = (args.title or timeline.get("title") or "").strip().replace("{", r"\{").replace("}", r"\}")

    fontsize = 92 if is_landscape else 86
    margin_v = 72 if is_landscape else 190
    ass_path = out_path.parent / "_thumb_title.ass"
    ass_text = f"""[Script Info]
Title: Thumbnail Headline
ScriptType: v4.00+
PlayResX: {width}
PlayResY: {height}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Thumb,{args.font},{fontsize},&H0000E5FF,&H00FFFFFF,&H00121218,&H80000000,-1,0,0,0,100,100,0,0,1,9,4,8,64,64,{margin_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.00,0:00:05.00,Thumb,title,0,0,0,,{title}
"""
    ass_path.write_text(ass_text, encoding="utf-8")

    vf = "eq=contrast=1.08:saturation=1.14"
    if title:
        vf += f",ass='{ffmpeg_ass_filter_path(ass_path)}'"

    subprocess.run(
        [
            "ffmpeg", "-y",
            "-ss", f"{ts:.3f}",
            "-i", str(video_path),
            "-vf", vf,
            "-frames:v", "1",
            "-q:v", "2",
            str(out_path),
        ],
        check=True,
    )
    print(f"[Thumbnail] Wrote {out_path} ({width}x{height} @ {ts:.2f}s)")


if __name__ == "__main__":
    main()
