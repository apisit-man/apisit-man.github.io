# Character & Environment Style Guide

Derived from the reference video aesthetic, adapted for a Thai classroom context.

## 1. Visual Language
- **Ink Outlines**: Crisp dark charcoal-black `#18181C`, uniform comic weight (`3–4.5px` in 1080×1920 space).
- **Color Palette**:
  - Classroom upper wall: Warm pastel cream-yellow `#F6EEB9` with subtle shading `#ECE1A3`
  - Window sky & tree: Bright soft sky `#B8E3F7`, green tree canopy `#82B678`
  - Green chalkboard: `#3B6D4E` with subtle chalk-smudge texture, brown wooden frame `#7D5B3E`, chalk stick & duster
  - Classroom floor: Muted warm beige-olive tile `#D8D6C3` with faint perspective seams `#C7C5B2`
  - Wooden desks & chairs: Warm honey-oak `#C99D6B` / top surface `#D7AF7E` / dark shaded side `#A97D4F`

## 2. Teacher Character (Thai Casual International)
- **Proportions**: Full-body stylized 2D cartoon human (contrasts sharply with the stick-figure students).
- **Face & Hair**:
  - Approachable Thai male teacher in his mid-30s to early-40s.
  - Warm Thai skin tone `#E8B892` (shadow `#D19D75`).
  - Neat short black hair `#1E2026` with subtle side-swept top & highlight sheen.
  - Stylish thin dark-metal round-rectangular glasses with soft white lens glint.
  - Expressive thick eyebrows, clean simple nose, ears, animated mouth with tongue/teeth shapes for lip-sync.
- **Outfit (Casual สากล — No Tie)**:
  - Rolled-sleeve collared button-down shirt (default dusty navy `#3B5B8C`, open collar button, **no necktie**, rolled cuffs showing forearms).
  - Dark leather belt `#4A3728` with silver buckle.
  - Khaki chino trousers `#B59B78`.
  - Casual dark-brown loafers/sneakers `#4E3B2E`.

## 3. Hero Student (Sticku-Style, Thai School Uniform)
- **Head**: Oversized round white circle `#FFFFFF` with bold `#18181C` ink stroke (`5px`) and soft grey inner crescent shadow `#E5E8EE`.
- **Hair**: 2–3 tiny curved black wispy strands on top of the head.
- **Limbs**: Thick black stick-figure arms and legs (`10–12px` rounded strokes), rounded mitten hands, solid oval black shoes.
- **Thai School Uniform**:
  - Crisp white short-sleeve collared school shirt (`#FFFFFF` with light-grey fold shading `#E6EAF0`, collar flaps, tiny chest pocket with faint navy embroidered initials mark).
  - Navy-blue Thai student shorts (`#1E2F4F`) with black/brown student belt.
- **Visual Anchor**: Bright **red backpack** (`#E5484D`, pocket highlight `#F26C70`, shaded side `#B83238`) with shoulder straps draped over the white shirt.

## 4. Background Classmates (Thai School Uniform)
- 3–4 seated students arranged in receding 3/4 rows behind the hero student, all wearing white Thai school shirts:
  - Student A (middle-left): White Sticku head, 2–3 tiny hair tufts.
  - Student B (back-center): White Sticku head, short spiky buzz-cut rim lines.
  - Student C (back-right): Thai girl with warm light-tan skin `#E6B896`, dark curly bob hair `#1F2026`, white Thai school shirt.
  - Student D (right): White Sticku head with soft curly brown hair `#8D6A43`.

## 5. Thai Subtitles (`libass`)
- Font: `Leelawadee UI` Bold (fallback `Tahoma` Bold).
- Color: Clean white fill `#FFFFFF`, solid black outline `4px`, subtle drop shadow `2px`, bottom-center positioned over the desk zone (`MarginV = 330` on `1080×1920`, roughly `72–82%` from top).
- Break Thai text into natural short phrases (`1–2` short lines per chunk) using `Intl.Segmenter('th')` / `pythainlp` so vowels and tone marks never detach or float.
