#!/usr/bin/env python3
"""
Apply standardized 3-Archetype Breadcrumb Navigation across apisit-man.github.io
driven strictly by scripts/site-ia-manifest.json (Single Source of Truth).

Archetypes:
  - A: Editorial / Directory Tailwind <nav> inside vertical <main>
  - B: App Sub-Header Strip (.site-bc--bar) placed before <main> (or after <body>)
  - C: Adaptive Floating Frosted Glass Pill (.site-bc--pill) placed after <body>
  - none: Strip any existing breadcrumbs (e.g. index*.html, meta-refresh stubs)

Idempotent: safe to re-run repeatedly with zero duplicates or drift.
"""

from __future__ import annotations

import html
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "scripts" / "site-ia-manifest.json"

# Regexes to strip existing breadcrumbs cleanly
RE_BREADCRUMB_NAV = re.compile(
    r"[ \t]*(?:<!--\s*Breadcrumb(?:\s+Navigation)?\s*-->\s*\r?\n)?"
    r"[ \t]*<nav\b[^>]*\baria-label=[\"']Breadcrumb[\"'][^>]*>[\s\S]*?</nav>[ \t]*(?:\r?\n)?",
    re.IGNORECASE,
)

RE_LEGACY_CATEGORY_BC = re.compile(
    r"[ \t]*<!--\s*Breadcrumbs\s*-->\s*\r?\n"
    r"[ \t]*<nav\b[^>]*>[\s\S]*?</nav>[ \t]*(?:\r?\n)?",
    re.IGNORECASE,
)

RE_BC_CSS_LINK = re.compile(
    r"[ \t]*<link\b[^>]*href=[\"'][^\"']*assets/css/breadcrumb\.css[\"'][^>]*>[ \t]*(?:\r?\n)?",
    re.IGNORECASE,
)

RE_HEAD_CLOSE = re.compile(r"</head>", re.IGNORECASE)
RE_MAIN_OPEN = re.compile(r"<main\b[^>]*>[ \t]*\r?\n?", re.IGNORECASE)
RE_MAIN_TAG_START = re.compile(r"[ \t]*<main\b[^>]*>", re.IGNORECASE)
RE_BODY_OPEN = re.compile(r"<body\b[^>]*>[ \t]*\r?\n?", re.IGNORECASE)


def build_crumbs(page_path: str, info: dict, taxonomy: dict) -> list[tuple[str, str | None]]:
    """Return ordered list of (label, href_or_None) for the breadcrumb trail."""
    tier = info["tier"]
    if tier in (0, "none"):
        return []

    lang = info["lang"]
    depth = page_path.count("/")
    prefix = "../" * depth

    home = taxonomy["home"][lang]
    crumbs: list[tuple[str, str | None]] = [(home["label"], prefix + home["href"])]

    if tier >= 3:
        cat_key = info["category"]
        cat = taxonomy[cat_key][lang]
        crumbs.append((cat["label"], prefix + cat["href"]))

    if tier == 4 and info.get("parent"):
        parent = info["parent"]
        crumbs.append((parent["label"], parent["href"]))

    crumbs.append((info["title_short"], None))
    return crumbs


def render_archetype_a(crumbs: list[tuple[str, str | None]], theme: str) -> str:
    """Render Tailwind editorial/directory breadcrumb inside vertical <main>."""
    if theme == "dark":
        nav_cls = "mb-5 flex items-center gap-2 text-xs sm:text-sm text-slate-400 min-w-0"
        link_cls = "hover:text-brand-400 transition-colors shrink-0"
        sep_cls = "text-slate-600 shrink-0"
        cur_cls = "text-slate-100 font-medium truncate"
    elif theme == "light":
        nav_cls = "mb-5 flex items-center gap-2 text-xs sm:text-sm text-slate-500 min-w-0"
        link_cls = "hover:text-brand-600 transition-colors shrink-0"
        sep_cls = "text-slate-400 shrink-0"
        cur_cls = "text-slate-800 font-medium truncate"
    else:  # dual
        nav_cls = "mb-5 flex items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 min-w-0"
        link_cls = "hover:text-brand-600 dark:hover:text-brand-400 transition-colors shrink-0"
        sep_cls = "text-slate-400 dark:text-slate-600 shrink-0"
        cur_cls = "text-slate-700 dark:text-slate-200 font-medium truncate"

    lines = [
        "        <!-- Breadcrumb Navigation -->",
        f'        <nav aria-label="Breadcrumb" class="{nav_cls}">',
    ]
    for i, (label, href) in enumerate(crumbs):
        esc_label = html.escape(label, quote=False)
        if i > 0:
            lines.append(f'            <span aria-hidden="true" class="{sep_cls}">/</span>')
        if href is not None:
            lines.append(f'            <a href="{href}" class="{link_cls}">{esc_label}</a>')
        else:
            lines.append(f'            <span class="{cur_cls}" aria-current="page">{esc_label}</span>')
    lines.append("        </nav>")
    return "\n".join(lines)


def render_archetype_bc(
    crumbs: list[tuple[str, str | None]], archetype: str, theme: str
) -> str:
    """Render Archetype B (.site-bc--bar) or C (.site-bc--pill) semantic breadcrumb."""
    variant = "site-bc--bar" if archetype == "B" else "site-bc--pill"
    theme_cls = f"site-bc--{theme}"
    last_idx = len(crumbs) - 1

    lines = [
        "    <!-- Breadcrumb Navigation -->",
        f'    <nav aria-label="Breadcrumb" class="site-bc {variant} {theme_cls}">',
    ]
    for i, (label, href) in enumerate(crumbs):
        esc_label = html.escape(label, quote=False)
        if i > 0:
            sep_cls = "site-bc__sep site-bc__sep-last" if i == last_idx else "site-bc__sep"
            lines.append(f'        <span aria-hidden="true" class="{sep_cls}">/</span>')
        if href is not None:
            lines.append(f'        <a href="{href}" class="site-bc__link">{esc_label}</a>')
        else:
            lines.append(f'        <span class="site-bc__current" aria-current="page">{esc_label}</span>')
    lines.append("    </nav>")
    return "\n".join(lines)


def apply_to_file(page_path: str, info: dict, taxonomy: dict) -> str:
    fp = ROOT / page_path
    if not fp.exists():
        raise FileNotFoundError(f"Missing file from manifest: {page_path}")

    with fp.open("r", encoding="utf-8", newline="") as f:
        original = f.read()
    newline = "\r\n" if "\r\n" in original else "\n"
    text = original

    # 1. Strip any existing breadcrumb navs & legacy category breadcrumbs & old CSS link
    text = RE_BREADCRUMB_NAV.sub("", text)
    if page_path.startswith("category-") and page_path.endswith(".html"):
        text = RE_LEGACY_CATEGORY_BC.sub("", text)
    text = RE_BC_CSS_LINK.sub("", text)

    archetype = info["archetype"]
    theme = info["theme"]
    crumbs = build_crumbs(page_path, info, taxonomy)

    # 2. If archetype is none (index*.html or redirect stubs), just save cleaned file
    if archetype == "none" or not crumbs:
        if text != original:
            with fp.open("w", encoding="utf-8", newline="") as f:
                f.write(text)
            return "cleaned"
        return "unchanged"

    # 3. For Archetypes B & C, inject breadcrumb.css link before </head>
    if archetype in ("B", "C"):
        depth = page_path.count("/")
        css_href = ("../" * depth) + "assets/css/breadcrumb.css"
        css_tag = f'    <link rel="stylesheet" href="{css_href}">{newline}'
        m_head = RE_HEAD_CLOSE.search(text)
        if not m_head:
            raise ValueError(f"No </head> found in {page_path}")
        text = text[: m_head.start()] + css_tag + text[m_head.start() :]

    # 4. Build & insert the new breadcrumb markup
    if archetype == "A":
        bc_html = render_archetype_a(crumbs, theme).replace("\n", newline)
        m_main = RE_MAIN_OPEN.search(text)
        if not m_main:
            raise ValueError(f"Archetype A page missing <main>: {page_path}")
        # Ensure <main ...> ends with a newline before bc_html
        prefix_chunk = text[: m_main.end()]
        if not prefix_chunk.endswith("\n"):
            prefix_chunk += newline
        text = prefix_chunk + bc_html + newline + text[m_main.end() :]

    elif archetype == "B":
        bc_html = render_archetype_bc(crumbs, "B", theme).replace("\n", newline)
        m_main = RE_MAIN_TAG_START.search(text)
        if m_main:
            # Place directly BEFORE <main> (between </header> and <main>, never inside flex-row <main>)
            insert_at = m_main.start()
            text = text[:insert_at] + bc_html + newline + text[insert_at:]
        else:
            m_body = RE_BODY_OPEN.search(text)
            if not m_body:
                raise ValueError(f"Archetype B page missing <body>: {page_path}")
            prefix_chunk = text[: m_body.end()]
            if not prefix_chunk.endswith("\n"):
                prefix_chunk += newline
            text = prefix_chunk + bc_html + newline + text[m_body.end() :]

    elif archetype == "C":
        bc_html = render_archetype_bc(crumbs, "C", theme).replace("\n", newline)
        m_body = RE_BODY_OPEN.search(text)
        if not m_body:
            raise ValueError(f"Archetype C page missing <body>: {page_path}")
        prefix_chunk = text[: m_body.end()]
        if not prefix_chunk.endswith("\n"):
            prefix_chunk += newline
        text = prefix_chunk + bc_html + newline + text[m_body.end() :]

    else:
        raise ValueError(f"Unknown archetype {archetype!r} for {page_path}")

    if text != original:
        with fp.open("w", encoding="utf-8", newline="") as f:
            f.write(text)
        return "updated"
    return "unchanged"


def main() -> int:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    taxonomy = manifest["taxonomy"]
    pages = manifest["pages"]

    counts = {"updated": 0, "cleaned": 0, "unchanged": 0}
    by_arch = {"A": 0, "B": 0, "C": 0, "none": 0}

    for page_path, info in sorted(pages.items()):
        status = apply_to_file(page_path, info, taxonomy)
        counts[status] += 1
        by_arch[info["archetype"]] += 1

    print(f"Processed {len(pages)} manifest pages:")
    print(f"  Status:    updated={counts['updated']}, cleaned={counts['cleaned']}, unchanged={counts['unchanged']}")
    print(f"  Archetype: A={by_arch['A']}, B={by_arch['B']}, C={by_arch['C']}, none={by_arch['none']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
