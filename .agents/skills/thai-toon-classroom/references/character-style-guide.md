# Studio 2D Sprite Style Guide (`thai-toon-classroom`)

## 1. Visual Identity
- Unified crisp 2D TV-cartoon / comic-ink style across teacher, student, and painted classroom background.
- Medium-weight dark charcoal-black ink outlines, warm soft cel-shading, natural daylight palette.

## 2. Included Transparent Sprite Assets (`assets/`)
- **`assets/teacher/`**:
  - `teacher_hips.png` (`256×673`, native face `+1` right) — hands on hips, stern frown
  - `teacher_point.png` (`343×659`, native face `+1` right) — leaning forward pointing/scolding
  - `teacher_shocked.png` (`391×668`, native face `-1` left) — shocked disbelief, splayed hands
- **`assets/student/`**:
  - `student_idle.png` (`209×636`, native face `-1` left) — innocent smile
  - `student_nervous.png` (`220×630`, native face `-1` left) — nervous hands + temple sweat drop
  - `student_explain.png` (`269×635`, native face `-1` left) — raising index finger explaining
  - `student_shrug.png` (`334×636`, native face `-1` left) — deadpan shrug, side-eye
- **`assets/bg/classroom_2d.jpg`**:
  - Vertical 9:16 painted Thai classroom with blank green chalkboard (dynamic `board_text` rendered unflipped in `scene_sprite_template.html`).

## 3. Adding New Poses or Characters
Generate a pose sheet on a **pure solid white (`#FFFFFF`) background** with generous whitespace between poses, then extract cleanly:
```bash
python scripts/extract_sprites.py \
  --input path/to/pose_sheet.jpg \
  --out-dir assets/teacher \
  --names "teacher_new1,teacher_new2" \
  --clear-pockets
```
*(Use `--clear-pockets` for colored shirts like the teacher's to remove enclosed pure-white gaps between bent elbows and torso. Omit `--clear-pockets` for white Thai school shirts if you want to be extra conservative with bright white pockets.)*
