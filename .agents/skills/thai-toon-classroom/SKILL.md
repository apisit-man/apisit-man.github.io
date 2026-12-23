---
name: thai-toon-classroom
description: Creates vertical (9:16) Thai classroom comedy cartoon shorts in a cohesive Studio 2D TV-cartoon style using transparent AI-generated character sprites (Thai male teacher in rolled-sleeve navy shirt, khaki chinos, glasses + Thai schoolboy in white uniform, navy shorts, red backpack) over a painted 2D Thai classroom background with dynamic chalkboard text, grounded speech-gated breathing/motion, camera zooms, Gemini TTS Thai voices, libass Thai subtitles (zero floating vowels/tone marks), procedural SFX, Zoom Freeze-frame outro, and a default 3-second Chalkboard Bell & Stamp channel branding outro. Use whenever the user asks for thai-toon-classroom, การ์ตูน 2D ครูไทยกับนักเรียน, การ์ตูนทีวี 2D ห้องเรียนไทย, แบบใหม่/สไปรต์, or full-body realistic-cartoon Thai classroom shorts. Do NOT trigger for Sticku stick-figure style (use thai-stick-classroom instead).
---

# Thai Toon Classroom (Studio 2D Hybrid Sprite)

One-command pipeline for crisp **1080×1920 (9:16, 30 fps)** Thai classroom comedy shorts using cohesive **Studio 2D TV-cartoon sprites** (`--renderer sprite`).

> For the classic **Sticku stick-figure SVG** style, use **`thai-stick-classroom`** instead.

## Bundled Assets (`assets/`)
- **Teacher (`assets/teacher/`)**: `teacher_hips.png`, `teacher_point.png`, `teacher_shocked.png` (mid-30s Thai male teacher, short black side-part hair, slim glasses, rolled-sleeve navy shirt without tie, khaki chinos, brown loafers).
- **Hero Student (`assets/student/`)**: `student_idle.png`, `student_nervous.png`, `student_explain.png`, `student_shrug.png` (Thai schoolboy in white short-sleeve shirt, navy shorts, black belt, red backpack).
- **Classroom BG (`assets/bg/`)**: `classroom_2d.jpg` (warm daylight 2D Thai classroom with blank green chalkboard for dynamic `board_text`).
- **Sprite Extractor**: `scripts/extract_sprites.py` (border flood-fill + `--clear-pockets` to add new poses cleanly).

## Workflow

1. **Generate `workspace/storyboard.json`**
   - Read `references/storyboard-schema.md` and `references/character-style-guide.md`.
   - Always include `"renderer": "sprite"` at the top level.
   - Map beats to supported poses (`teacher_pose`: `hands_on_hips`, `point_scold`, `shocked_lean`; `student_pose`: `sit_idle`, `sit_nervous`, `point_explain`, `shrug`) and cameras (`two_shot_right`, `two_shot_left`, `student_closeup`, `teacher_shock_zoom`, `wide_class`).

2. **Human Checkpoint (Mandatory)**
   - Present the title, chalkboard text, outro style, and Markdown beat table (`Beat | Speaker | Camera | Teacher Pose | Student Pose | FX / SFX | Dialogue`).
   - **STOP and wait for user approval or edits** before generating TTS or rendering video.

3. **Build Audio, Animation, Subtitles & Final MP4**
   ```bash
   python "C:\Users\atong\.gemini\config\skills\thai-toon-classroom\scripts\build_video.py" --storyboard workspace/storyboard.json --out-dir workspace --renderer sprite
   ```
   - `build_video.py` automatically runs `scripts/preflight_check.py` first (validates enums, sprite PNGs, Thai font availability, `board_text` length, and pacing alerts).
   - Useful flags:
     - `--simulate` — zero-cost test mode (forces free `edge-tts` across all beats and sets `simulated=true`, never calls Gemini API).
     - `--skip-tts` — reuse existing `workspace/dialogue.wav` & `workspace/timeline.json` when only tweaking visuals, poses, camera, chalkboard text, or SFX.
     - `--engine edge` — use `edge-tts` consistently for the whole episode.
     - `--allow-mixed-fallback` — disabled by default for **strict voice continuity** (prevents mixing Gemini and Edge voices in the same episode).
     - `--ambience classroom` — optional subtle procedural classroom room tone underneath speech.
     - `--no-brand-outro` — disable the default 3-second **Chalkboard Bell & Stamp** channel branding outro (`scripts/brand_outro_template.html`, electric 32 Hz school bell + `ห้องเรียนหรรษา` + red `✓ ติดตาม!` stamp + grounded student/teacher + `EP. หน้าจะโดนเรื่องอะไร?`, no `© AT` credit). Customize text per episode via `"brand_outro"` in `storyboard.json`.
     - Supports both `"aspect_ratio": "9:16"` (`1080×1920`) and `"16:9"` (`1920×1080`) natively.

4. **Visual & Audio QA (Mandatory)**
   - Inspect `workspace/qa/contact_sheet.png`, `workspace/qa/qa_captions_strip.png`, `workspace/qa/qa_brand_outro.png`, and `workspace/qa/qa_motion_report.json` with `read_file` to verify clean sprite transparency, grounded floor shadows, readable dynamic chalkboard text, zero floating Thai vowels/tone marks, branding outro framing, no mixed TTS engines (`mixed_engines: false`), and pacing dwell alerts (`> 3.5s`).
   - **Optional Thumbnail Kit**: After user approval, run `scripts/make_thumbnail.py --video workspace/final_short.mp4 --timeline workspace/timeline.json --out workspace/thumbnail.png` (never blocks delivery).

## API Key Safety
- `generate_thai_tts.py` reads `GEMINI_API_KEY` or `GOOGLE_API_KEY` from local env vars (or local git-ignored `Gemini_API_Key.txt`). Never hardcode or print keys.
