# Storyboard Schema (`workspace/storyboard.json`)

Use this schema for every `thai-stick-classroom` episode.

## Top-Level Fields
- `title` (string): Episode title.
- `board_text` (string, optional): Short chalkboard text or formula (e.g., `"100 × 0 = ?"` or `"บทที่ 1"`). Keep short (1–2 lines) so it reads cleanly in 3/4 view.
- `mode` (string): `"two_char_banter"` (default, 4–6 beats like the reference) or `"rule_of_three"`.
- `aspect_ratio`: `"9:16"` (`1080×1920`, `30 fps`, default) or `"16:9"` (`1920×1080`, `30 fps`, native framing).
- `language`: `"th"` (auto-detected if omitted).
- `teacher_shirt_color` (hex, optional): Default `"#3B5B8C"` (slate navy casual button-down). Other good options: `"#4A7C6F"` (sage), `"#5A7AA8"` (sky-slate), `"#8C584A"` (terracotta).
- `beats` (array): Ordered dialogue & visual beats.
- `outro` (object):
  - `type`: `"zoom_freeze"` (default)
  - `target`: `"teacher"` (default) or `"student"`
  - `duration_sec`: `2.2`–`2.8` (default `2.4`)
  - `sfx`: `"vine_boom"` | `"record_scratch"` | `"whoosh_hit"` | `"none"` (default `"vine_boom"`)
  - `caption` (optional string): e.g. `"เดี๋ยวๆๆ!"` or `""`
- `brand_outro` (object, optional — **enabled by default** in `thai-toon-classroom`):
  - `enabled`: `true` (default) or `false` (or pass `--no-brand-outro`)
  - `duration_sec`: `3.0` (default)
  - `badge_text`: `"กริ่งเลิกเรียนแล้ว!"` (default)
  - `channel_name`: `"ห้องเรียนหรรษา"` (default)
  - `tagline`: `"ครูครับ… ผมมีคำถาม!"` (default)
  - `stamp_text`: `"✓ ติดตาม!"` (default)
  - `cta`: `"EP. หน้าจะโดนเรื่องอะไร?"` (default)

## Beat Object Fields
```json
{
  "id": "b1",
  "speaker": "teacher",
  "camera": "two_shot_right",
  "teacher_pose": "point_scold",
  "teacher_expression": "stern",
  "student_pose": "sit_idle",
  "student_expression": "innocent",
  "class_reaction": "look",
  "fx": "none",
  "sfx": "none",
  "text": "สมชาย ทำไมเธอสอบตกเลขทุกครั้งเลย?",
  "style": "stern yet funny exasperated Thai male teacher asking a student",
  "pause_after_ms": 260
}
```

## Supported Enum Values
- **`speaker`**: `"teacher"`, `"student"`, `"classmate"` (optional `"gemini_voice"` override per beat)
- **`camera`**:
  - `"two_shot_right"` — Teacher on RIGHT pointing/facing LEFT, Student on LEFT (open window + chalkboard behind).
  - `"two_shot_left"` — Reversed angle: Teacher on LEFT facing RIGHT, Student on RIGHT (window on back-right wall).
  - `"student_closeup"` — Punch-in close-up on the Hero Student (teacher edge slightly visible on left).
  - `"teacher_shock_zoom"` — Dramatic close-up zoom on the Teacher reacting in shock.
  - `"wide_class"` — Wide establishing 3/4 view showing more of the classroom.
- **`teacher_pose`**: `"idle"`, `"point_scold"`, `"hands_on_hips"`, `"explain"`, `"facepalm"`, `"shocked_lean"`
- **`teacher_expression`**: `"neutral"`, `"stern"`, `"smile"`, `"happy"`, `"confused"`, `"annoyed"`, `"shocked"`, `"deadpan"`
- **`student_pose`**: `"sit_idle"`, `"sit_nervous"`, `"point_explain"`, `"shrug"`, `"hand_raise"`, `"head_desk"`
- **`student_expression`**: `"neutral"`, `"innocent"`, `"smile"`, `"happy"`, `"nervous_sweat"`, `"side_eye"`, `"squint_tired"`, `"sad"`, `"shocked"`, `"deadpan"`
- **`class_reaction`**: `"idle"`, `"look"`, `"shocked"`, `"confused"`, `"laugh"`
- **`fx`**: `"none"`, `"sweat_drop"`, `"shock_lines"`, `"anger_vein"`, `"question_marks"` (comma-separated allowed, e.g. `"sweat_drop,question_marks"`)
- **`sfx`**: `"none"`, `"whoosh"`, `"vine_boom"`, `"pop"`, `"record_scratch"`, `"chalk_tap"`, `"gasp"`, `"whoosh_hit"`
