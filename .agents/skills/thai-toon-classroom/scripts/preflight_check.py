"""Preflight validator for thai-stick-classroom & thai-toon-classroom storyboards.

Checks schema, supported enums, sprite assets, Thai font availability,
board_text length, and pacing/motion alerts before calling TTS or rendering.
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

VALID_SPEAKERS = {"teacher", "student", "student_1", "student_2", "classmate"}
VALID_CAMERAS = {
    "two_shot_right",
    "two_shot_left",
    "student_closeup",
    "teacher_shock_zoom",
    "wide_class",
}
VALID_TEACHER_POSES = {
    "idle",
    "point_scold",
    "hands_on_hips",
    "explain",
    "facepalm",
    "shocked_lean",
}
VALID_STUDENT_POSES = {
    "sit_idle",
    "sit_nervous",
    "point_explain",
    "shrug",
    "hand_raise",
    "head_desk",
}
VALID_FX = {"none", "sweat_drop", "shock_lines", "anger_vein", "question_marks"}
VALID_SFX = {
    "none",
    "whoosh",
    "vine_boom",
    "pop",
    "record_scratch",
    "chalk_tap",
    "gasp",
    "whoosh_hit",
}

TEACHER_SPRITE_FILES = {
    "hands_on_hips": "teacher_hips.png",
    "point_scold": "teacher_point.png",
    "shocked_lean": "teacher_shocked.png",
    "idle": "teacher_hips.png",
    "explain": "teacher_point.png",
    "facepalm": "teacher_shocked.png",
}
STUDENT_SPRITE_FILES = {
    "sit_idle": "student_idle.png",
    "sit_nervous": "student_nervous.png",
    "point_explain": "student_explain.png",
    "shrug": "student_shrug.png",
    "hand_raise": "student_explain.png",
    "head_desk": "student_nervous.png",
}


def check_font_available(font_name: str) -> bool:
    """Best-effort check whether a font family exists on Windows/Linux."""
    target = font_name.lower().strip()
    try:
        if sys.platform == "win32":
            ps = (
                "Add-Type -AssemblyName System.Drawing; "
                "[System.Drawing.FontFamily]::Families | ForEach-Object { $_.Name }"
            )
            res = subprocess.run(
                ["powershell", "-NoProfile", "-Command", ps],
                capture_output=True,
                text=True,
                timeout=8,
                check=False,
            )
            if res.returncode == 0 and res.stdout:
                families = {line.strip().lower() for line in res.stdout.splitlines() if line.strip()}
                return target in families
        else:
            res = subprocess.run(
                ["fc-list", ":family"],
                capture_output=True,
                text=True,
                timeout=6,
                check=False,
            )
            if res.returncode == 0 and res.stdout:
                return target in res.stdout.lower()
    except Exception:
        pass
    return True  # Do not false-fail if font inspection is unavailable


def estimate_thai_word_count(text: str) -> int:
    """Rough spoken word count without hard dependency on pythainlp."""
    clean = " ".join(text.strip().split())
    if not clean:
        return 0
    # Thai averages ~3.5–4 chars per spoken word
    latin_words = len([t for t in clean.split() if any(ch.isascii() and ch.isalnum() for ch in t)])
    thai_chars = sum(1 for ch in clean if "\u0e00" <= ch <= "\u0e7f")
    return latin_words + max(0, round(thai_chars / 3.8))


def validate_storyboard(
    sb_path: Path,
    renderer: str = "auto",
    font_name: str = "Leelawadee UI",
    skill_root: Path | None = None,
) -> dict:
    errors: list[str] = []
    warnings: list[str] = []

    if not sb_path.is_file():
        return {"ok": False, "errors": [f"Storyboard not found: {sb_path}"], "warnings": []}

    try:
        sb = json.loads(sb_path.read_text(encoding="utf-8"))
    except Exception as exc:
        return {"ok": False, "errors": [f"Invalid JSON in {sb_path}: {exc}"], "warnings": []}

    effective_renderer = renderer if renderer != "auto" else sb.get("renderer", "sprite")
    if effective_renderer not in ("svg", "sprite"):
        errors.append(f"Unsupported renderer: {effective_renderer!r} (expected 'svg' or 'sprite')")

    aspect = sb.get("aspect_ratio", "9:16")
    if aspect not in ("9:16", "16:9"):
        errors.append(f"Unsupported aspect_ratio: {aspect!r} (expected '9:16' or '16:9')")

    board_text = str(sb.get("board_text") or "")
    if len(board_text) > 36:
        warnings.append(f"board_text is long ({len(board_text)} chars); keep <= 36 chars so it reads cleanly.")

    beats = sb.get("beats", [])
    if not isinstance(beats, list) or not beats:
        errors.append("storyboard.json must contain a non-empty 'beats' array.")
        return {"ok": False, "errors": errors, "warnings": warnings}

    assets_dir = (skill_root / "assets") if skill_root else None
    if effective_renderer == "sprite" and assets_dir and assets_dir.is_dir():
        bg_path = assets_dir / "bg" / "classroom_2d.jpg"
        if not bg_path.is_file():
            errors.append(f"Missing classroom background: {bg_path}")

    prev_cam = None
    cam_streak = 0
    prev_pose_pair = None
    seen_ids: set[str] = set()

    for idx, beat in enumerate(beats):
        bid = str(beat.get("id") or f"b{idx+1}")
        if bid in seen_ids:
            errors.append(f"Duplicate beat id: {bid}")
        seen_ids.add(bid)

        speaker = beat.get("speaker", "teacher")
        if speaker not in VALID_SPEAKERS:
            warnings.append(f"[{bid}] unusual speaker {speaker!r} (valid: {sorted(VALID_SPEAKERS)})")

        cam = beat.get("camera", "two_shot_right")
        if cam not in VALID_CAMERAS:
            errors.append(f"[{bid}] invalid camera {cam!r} (valid: {sorted(VALID_CAMERAS)})")
        if cam == prev_cam:
            cam_streak += 1
        else:
            cam_streak = 1
            prev_cam = cam
        if cam_streak >= 3:
            warnings.append(f"[{bid}] pacing: same camera {cam!r} used {cam_streak} beats in a row.")

        t_pose = beat.get("teacher_pose", "idle")
        if t_pose not in VALID_TEACHER_POSES:
            errors.append(f"[{bid}] invalid teacher_pose {t_pose!r} (valid: {sorted(VALID_TEACHER_POSES)})")
        s_pose = beat.get("student_pose", "sit_idle")
        if s_pose not in VALID_STUDENT_POSES:
            errors.append(f"[{bid}] invalid student_pose {s_pose!r} (valid: {sorted(VALID_STUDENT_POSES)})")

        if effective_renderer == "sprite" and assets_dir and assets_dir.is_dir():
            t_file = TEACHER_SPRITE_FILES.get(t_pose)
            if t_file and not (assets_dir / "teacher" / t_file).is_file():
                errors.append(f"[{bid}] missing teacher sprite: assets/teacher/{t_file}")
            s_file = STUDENT_SPRITE_FILES.get(s_pose)
            if s_file and not (assets_dir / "student" / s_file).is_file():
                errors.append(f"[{bid}] missing student sprite: assets/student/{s_file}")

        fx_raw = str(beat.get("fx", "none") or "none")
        for fx_item in [x.strip() for x in fx_raw.split(",") if x.strip()]:
            if fx_item not in VALID_FX:
                warnings.append(f"[{bid}] unknown fx {fx_item!r} (valid: {sorted(VALID_FX)})")

        sfx = str(beat.get("sfx", "none") or "none")
        if sfx not in VALID_SFX:
            errors.append(f"[{bid}] invalid sfx {sfx!r} (valid: {sorted(VALID_SFX)})")

        text = str(beat.get("text") or "").strip()
        if not text:
            errors.append(f"[{bid}] empty dialogue text.")
        else:
            est_words = estimate_thai_word_count(text)
            if est_words > 18:
                warnings.append(
                    f"[{bid}] dialogue looks long (~{est_words} words, {len(text)} chars); "
                    "subtitles may wrap beyond 2 lines."
                )

        pose_pair = (t_pose, s_pose)
        if prev_pose_pair == pose_pair and fx_raw == "none" and sfx == "none":
            warnings.append(f"[{bid}] static hold: same poses {pose_pair} as previous beat with no fx/sfx.")
        prev_pose_pair = pose_pair

    outro = sb.get("outro", {}) or {}
    outro_type = outro.get("type", "zoom_freeze")
    outro_dur = float(outro.get("duration_sec", 2.4))
    if outro_type != "none" and not (1.2 <= outro_dur <= 4.5):
        warnings.append(f"[outro] duration_sec={outro_dur:.2f}s is outside recommended 1.5–4.0s range.")
    outro_sfx = str(outro.get("sfx", "vine_boom") or "none")
    if outro_sfx not in VALID_SFX:
        errors.append(f"[outro] invalid sfx {outro_sfx!r} (valid: {sorted(VALID_SFX)})")

    if not check_font_available(font_name):
        warnings.append(
            f"Font {font_name!r} was not found in system fonts; libass will substitute a fallback font. "
            "Verify Thai glyphs visually in qa/qa_captions_strip.png."
        )

    return {
        "ok": len(errors) == 0,
        "renderer": effective_renderer,
        "aspect_ratio": aspect,
        "beat_count": len(beats),
        "errors": errors,
        "warnings": warnings,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Preflight validator for Thai classroom storyboards.")
    parser.add_argument("--storyboard", required=True, help="Path to storyboard.json")
    parser.add_argument("--renderer", choices=("svg", "sprite", "auto"), default="auto")
    parser.add_argument("--font", default="Leelawadee UI")
    parser.add_argument("--json", action="store_true", help="Output JSON report")
    args = parser.parse_args()

    skill_root = Path(__file__).resolve().parent.parent
    report = validate_storyboard(
        Path(args.storyboard).resolve(),
        renderer=args.renderer,
        font_name=args.font,
        skill_root=skill_root,
    )

    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        status = "PASS" if report["ok"] else "FAIL"
        print(
            f"[Preflight] {status} | renderer={report.get('renderer')} | "
            f"ratio={report.get('aspect_ratio')} | beats={report.get('beat_count')}"
        )
        for err in report["errors"]:
            print(f"  ERROR: {err}")
        for warn in report["warnings"]:
            print(f"  WARN : {warn}")

    sys.exit(0 if report["ok"] else 1)


if __name__ == "__main__":
    main()
