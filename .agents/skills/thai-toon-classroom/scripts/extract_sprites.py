"""Extract isolated transparent RGBA PNG sprites from a solid-white pose sheet.

Uses border flood-fill BFS so interior white areas (white Thai school shirts,
eye sclera, teeth, highlights) are NEVER punched out!
Applies gentle anti-aliased edge feathering and trims each sprite cleanly.
"""

from __future__ import annotations

import argparse
from collections import deque
from pathlib import Path

from PIL import Image


def is_bg_white(r: int, g: int, b: int, thresh: int = 238, max_chroma: int = 22) -> bool:
    return r >= thresh and g >= thresh and b >= thresh and (max(r, g, b) - min(r, g, b)) <= max_chroma


def flood_remove_white_bg(img: Image.Image, thresh: int = 236) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    visited = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    # Seed all border pixels that match white background
    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg_white(r, g, b, thresh):
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not visited[y][x]:
                r, g, b, _ = px[x, y]
                if is_bg_white(r, g, b, thresh):
                    visited[y][x] = True
                    q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (255, 255, 255, 0)
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg_white(r, g, b, thresh):
                    visited[ny][nx] = True
                    q.append((nx, ny))

    # Gentle 1px edge feather/defringe on pixels directly bordering transparency
    updates: list[tuple[int, int, tuple[int, int, int, int]]] = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            near_bg = (
                px[x - 1, y][3] == 0
                or px[x + 1, y][3] == 0
                or px[x, y - 1][3] == 0
                or px[x, y + 1][3] == 0
            )
            if near_bg:
                lum = (r + g + b) / 3.0
                if lum > 215 and (max(r, g, b) - min(r, g, b)) < 28:
                    # Semi-transparent white fringe -> softly fade out
                    new_a = max(0, int(round((250 - lum) / 35.0 * 180)))
                    updates.append((x, y, (r, g, b, new_a)))
    for x, y, val in updates:
        px[x, y] = val

    return rgba


def split_horizontal_components(rgba: Image.Image, expected_count: int, min_gap: int = 8) -> list[Image.Image]:
    """Split a pose sheet horizontally by empty transparent columns."""
    w, h = rgba.size
    alpha = rgba.split()[3]
    px = alpha.load()

    col_has_ink = [any(px[x, y] > 24 for y in range(h)) for x in range(w)]
    spans: list[tuple[int, int]] = []
    in_span = False
    start = 0
    empty_run = 0
    for x in range(w):
        if col_has_ink[x]:
            if not in_span:
                in_span = True
                start = x
            empty_run = 0
        else:
            if in_span:
                empty_run += 1
                if empty_run >= min_gap:
                    spans.append((start, x - empty_run + 1))
                    in_span = False
    if in_span:
        spans.append((start, w))

    # Filter tiny dust specks (<3% width)
    spans = [(a, b) for a, b in spans if (b - a) >= max(24, w * 0.04)]
    if len(spans) != expected_count:
        print(f"[WARN] Found {len(spans)} horizontal spans (expected {expected_count}); using even slices.")
        step = w // expected_count
        spans = [(i * step, (i + 1) * step if i < expected_count - 1 else w) for i in range(expected_count)]

    crops: list[Image.Image] = []
    for x1, x2 in spans:
        sub = rgba.crop((x1, 0, x2, h))
        bbox = sub.getbbox()
        if bbox:
            pad = 8
            bx1 = max(0, bbox[0] - pad)
            by1 = max(0, bbox[1] - pad)
            bx2 = min(sub.width, bbox[2] + pad)
            by2 = min(sub.height, bbox[3] + pad)
            sub = sub.crop((bx1, by1, bx2, by2))
        crops.append(sub)
    return crops


def remove_enclosed_white_pockets(rgba: Image.Image, min_area: int = 350, thresh: int = 247) -> Image.Image:
    """Remove enclosed pure-white gaps (e.g. between bent arms & torso) while keeping small eye sclera."""
    w, h = rgba.size
    px = rgba.load()
    visited = [[False] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            if visited[y][x]:
                continue
            r, g, b, a = px[x, y]
            if a == 0 or not is_bg_white(r, g, b, thresh=thresh, max_chroma=10):
                continue
            # BFS this connected pure-white region
            comp: list[tuple[int, int]] = []
            q: deque[tuple[int, int]] = deque([(x, y)])
            visited[y][x] = True
            while q:
                cx, cy = q.popleft()
                comp.append((cx, cy))
                for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                    if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                        nr, ng, nb, na = px[nx, ny]
                        if na > 0 and is_bg_white(nr, ng, nb, thresh=thresh, max_chroma=10):
                            visited[ny][nx] = True
                            q.append((nx, ny))
            if len(comp) >= min_area:
                for cx, cy in comp:
                    px[cx, cy] = (255, 255, 255, 0)
    return rgba


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, help="Source pose sheet image (solid white bg)")
    parser.add_argument("--out-dir", required=True, help="Output folder for PNG sprites")
    parser.add_argument("--names", required=True, help="Comma-separated output names (without .png)")
    parser.add_argument("--thresh", type=int, default=234)
    parser.add_argument("--grid", default="1xN", help="Layout grid, e.g. '1x3', '1x4', or '2x2'")
    parser.add_argument("--clear-pockets", action="store_true", help="Remove enclosed pure-white arm/torso gaps")
    args = parser.parse_args()

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    names = [n.strip() for n in args.names.split(",") if n.strip()]

    img = Image.open(args.input)
    rgba = flood_remove_white_bg(img, thresh=args.thresh)
    if args.clear_pockets:
        rgba = remove_enclosed_white_pockets(rgba)

    if args.grid == "2x2" and len(names) == 4:
        hw, hh = rgba.width // 2, rgba.height // 2
        boxes = [(0, 0, hw, hh), (hw, 0, rgba.width, hh), (0, hh, hw, rgba.height), (hw, hh, rgba.width, rgba.height)]
        crops = []
        for b in boxes:
            sub = rgba.crop(b)
            bbox = sub.getbbox()
            if bbox:
                pad = 8
                sub = sub.crop((max(0, bbox[0] - pad), max(0, bbox[1] - pad), min(sub.width, bbox[2] + pad), min(sub.height, bbox[3] + pad)))
            crops.append(sub)
    else:
        crops = split_horizontal_components(rgba, len(names))

    for name, crop in zip(names, crops):
        out_path = out_dir / f"{name}.png"
        crop.save(out_path, "PNG")
        print(f"[Sprite] Saved {out_path} ({crop.width}x{crop.height})")


if __name__ == "__main__":
    main()
