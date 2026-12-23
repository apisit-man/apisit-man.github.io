---
name: thai-stick-classroom
description: Creates vertical (9:16) Thai classroom comedy cartoon shorts in the classic Sticku stick-figure style using a pure Modular SVG Vector Rig v3 (Thai male teacher in rolled-sleeve shirt without tie, chinos, glasses + Sticku round-white-headed students with stick limbs in Thai school uniform and red backpack + 4 classmates in a 3/4 SVG classroom). Uses headless Chrome/Edge rendering, Gemini TTS Thai voices, lip-sync, libass Thai subtitles (zero floating vowels/tone marks), procedural SFX, and Zoom Freeze-frame outro. Use whenever the user asks for thai-stick-classroom, การ์ตูนสติ๊กแมนห้องเรียนไทย, Sticku ภาษาไทย, ก้างปลา, แบบ SVG, or แบบเก่า. Do NOT trigger for full-body Studio 2D TV-cartoon sprite style (use thai-toon-classroom instead).
---

# Thai Stick Classroom (Classic Sticku SVG Rig v3)

One-command production pipeline for crisp **1080×1920 (9:16, 30 fps)** Thai classroom comedy shorts in the **Thai Casual Teacher (SVG Rig v3) + Sticku Student (Thai Uniform)** style (`--renderer svg`).

> For the **Studio 2D TV-cartoon hybrid sprite** style, use **`thai-toon-classroom`** instead.

## Core Design Defaults
- **Teacher (Thai Casual International)**: Approachable 30s–40s Thai male teacher, neat short black hair, warm skin tone, thin glasses, rolled-sleeve button-down shirt (no tie), khaki chinos, casual loafers.
- **Hero Student (Sticku-style, Thai School Uniform)**: Large round white head with thick `#18181C` ink outline, 2–3 tiny wispy hair strands, black stick arms/legs, white short-sleeve Thai school shirt, navy shorts, and bright **red backpack**.
- **Background Classmates**: 3–4 minimal classmates in Thai white school shirts seated in receding 3/4 wooden desks who react to each beat.
- **Rendering**: Deterministic **Modular SVG Vector Rig** (`scripts/scene_template.html`) rendered at 1080×1920 via headless Chrome/Edge (`scripts/render_frames.mjs`) + **libass Thai subtitles** (`ffmpeg -vf ass=...`) so Thai vowels and tone marks render with proper HarfBuzz shaping (never use Pillow `ImageDraw.text` for Thai captions because Windows Pillow may lack `libraqm`).
- **Outro**: **Zoom Freeze-frame + SFX** (no copyrighted meme clips required by default).

## Workflow

1. **Generate `workspace/storyboard.json`**
   - Read `references/storyboard-schema.md` and `references/character-style-guide.md`.
   - From the user's short topic or joke, write a tight **12–20 second** Thai script:
     - **Default mode (`two_char_banter`)**: Setup/scold (`two_shot_right`) → nervous excuse (`two_shot_left`) → absurd logic punch-in (`student_closeup`) → deadpan follow-up (`two_shot_left`) → shocked teacher reaction (`teacher_shock_zoom` + `whoosh` / `vine_boom`) → **Zoom Freeze-frame + SFX outro** (`2.2–2.6s`).
     - Keep each beat concise (natural spoken Thai, ~6–15 words max) so subtitles fit cleanly in 1–2 short lines.
     - Pair every beat with an explicit `camera`, `teacher_pose`, `teacher_expression`, `student_pose`, `student_expression`, `class_reaction`, `fx`, `sfx`, and `style` (acting note for Gemini TTS).
   - Write the JSON to `workspace/storyboard.json`.

2. **Human Checkpoint (Mandatory)**
   - Present a clean summary to the user:
     - Title & Chalkboard text (`board_text`)
     - Outro style (`zoom_freeze`, target, duration, SFX)
     - Markdown table: `Beat | Speaker | Camera | Teacher Pose/Expr | Student Pose/Expr | FX / SFX | Dialogue`
   - **STOP and wait for user approval or edits** before generating TTS audio or rendering the video.

3. **Build Audio, Animation, Subtitles & Final MP4**
   - Once approved, run the master builder:
     ```bash
     python "C:\Users\atong\.gemini\config\skills\thai-stick-classroom\scripts\build_video.py" --storyboard workspace/storyboard.json --out-dir workspace
     ```
   - `build_video.py` automatically runs `scripts/preflight_check.py` first (validates enums, Thai font availability, `board_text` length, and pacing alerts).
   - Useful flags for fast iteration:
     - `--simulate` — zero-cost test mode (forces free `edge-tts` across all beats and sets `simulated=true`, never calls Gemini API).
     - `--skip-tts` — reuse existing `workspace/dialogue.wav` and `workspace/timeline.json` when only tweaking visuals, poses, camera, chalkboard text, or SFX.
     - `--engine edge` — force `edge-tts` consistently for the whole episode.
     - `--allow-mixed-fallback` — disabled by default for **strict voice continuity** (prevents mixing Gemini and Edge voices in the same episode).
     - `--ambience classroom` — optional subtle procedural classroom room tone underneath speech.
     - `--model gemini-3.8-flash-lite-tts` — faster lower-latency Gemini TTS model.
     - Supports both `"aspect_ratio": "9:16"` (`1080×1920`) and `"16:9"` (`1920×1080`) natively.

4. **Visual & Audio QA (Mandatory)**
   - Inspect `workspace/qa/contact_sheet.png`, `workspace/qa/qa_captions_strip.png`, and `workspace/qa/qa_motion_report.json` with `read_file`:
     - Thai teacher face, glasses, rolled-sleeve shirt (no tie), and chinos look clean and natural.
     - Sticku hero student wears the Thai white school shirt, navy shorts, and red backpack.
     - Camera flips (`two_shot_right` ↔ `two_shot_left`), punch-in close-up, and shock zoom match the dialogue beats.
     - Thai subtitles have **zero floating vowels/tone marks**, clear contrast, and readable phrasing.
     - Confirm `mixed_engines: false` and check any `dwell_alerts` (`> 3.5s`).
   - **Optional Thumbnail Kit**: After user approval, run `scripts/make_thumbnail.py --video workspace/final_short.mp4 --timeline workspace/timeline.json --out workspace/thumbnail.png` (never blocks delivery).
   - Report the final MP4 path, duration, resolution, and any notable details clearly to the user.

## API Key Safety
- `generate_thai_tts.py` reads `GEMINI_API_KEY` or `GOOGLE_API_KEY` from local environment variables (or a local git-ignored `Gemini_API_Key.txt`).
- Never hardcode or print raw API keys in files, logs, or chat.
