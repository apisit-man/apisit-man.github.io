#!/usr/bin/env python3
"""
Apply standardized SEO & Bilingual head metadata across apisit-man.github.io
driven strictly by scripts/site-ia-manifest.json (Single Source of Truth).

Enforces on all 167 manifest pages:
  1. <html lang="th|en"> matches manifest lang (fixes lang mismatches).
  2. Self-referencing <link rel="canonical"> on all 163 non-redirect pages
     (leaves the 4 meta-refresh redirect stubs' existing canonical intact).
  3. Clean, non-duplicated reciprocal <link rel="alternate" hreflang="th|en|x-default">
     on every TH/EN pair present on disk (x-default points to TH default).
  4. <script type="application/ld+json" data-site-breadcrumb="true"> containing
     valid Schema.org BreadcrumbList synced 1:1 with the manifest & HTML <nav>
     on all 161 content pages (tier 2, 3, 4).

Idempotent: safe to re-run repeatedly with zero changes on second run.
"""

from __future__ import annotations

import json
import pathlib
import posixpath
import re
import sys
from urllib.parse import quote

ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "scripts" / "site-ia-manifest.json"
BASE_URL = "https://apisit-man.github.io/"

RE_HTML_TAG = re.compile(r"<html\b([^>]*)>", re.IGNORECASE)
RE_LANG_ATTR = re.compile(r"\blang=[\"'][^\"']*[\"']", re.IGNORECASE)
RE_HEAD_CLOSE = re.compile(r"</head>", re.IGNORECASE)

# Match any <link ...> tag (single-line) in head
RE_LINK_TAG_LINE = re.compile(r"[ \t]*<link\b[^>]*>[ \t]*(?:\r?\n)?", re.IGNORECASE)

# Match our managed SEO comment block or BreadcrumbList script block
RE_SEO_BLOCK_COMMENT = re.compile(
    r"[ \t]*<!--\s*(?:Canonical & Hreflang|BreadcrumbList Schema\.org)\s*-->[ \t]*(?:\r?\n)?",
    re.IGNORECASE,
)
RE_BC_JSONLD = re.compile(
    r"[ \t]*<script\b[^>]*\bdata-site-breadcrumb=[\"']true[\"'][^>]*>[\s\S]*?</script>[ \t]*(?:\r?\n)?",
    re.IGNORECASE,
)


def abs_url(rel_posix_path: str) -> str:
    """Convert a repo-relative POSIX path (with optional #hash) to canonical absolute URL."""
    if "#" in rel_posix_path:
        path_part, frag = rel_posix_path.split("#", 1)
        frag_part = "#" + frag
    else:
        path_part, frag_part = rel_posix_path, ""

    if path_part == "index.html" and not frag_part:
        return BASE_URL

    encoded = quote(path_part, safe="/")
    return BASE_URL + encoded + frag_part


def find_bilingual_pair(page_path: str, all_pages: dict) -> tuple[str, str] | None:
    """Return (th_path, en_path) if page_path belongs to a TH/EN pair on disk."""
    if page_path.endswith("-en.html"):
        th_path = page_path[:-8] + ".html"
        en_path = page_path
    elif page_path.endswith(".html"):
        th_path = page_path
        en_path = page_path[:-5] + "-en.html"
    else:
        return None

    if th_path in all_pages and en_path in all_pages:
        if all_pages[th_path]["tier"] != "none" and all_pages[en_path]["tier"] != "none":
            return (th_path, en_path)
    return None


def is_canonical_or_hreflang_link(tag: str) -> bool:
    """Return True if <link ...> is rel='canonical' or rel='alternate' with hreflang."""
    if re.search(r"\brel=[\"']canonical[\"']", tag, re.IGNORECASE):
        return True
    if re.search(r"\brel=[\"']alternate[\"']", tag, re.IGNORECASE) and re.search(
        r"\bhreflang=", tag, re.IGNORECASE
    ):
        return True
    return False


def strip_head_seo_tags(head_text: str) -> str:
    """Remove existing canonical, hreflang alternate, and managed BreadcrumbList JSON-LD in <head>."""
    head_text = RE_SEO_BLOCK_COMMENT.sub("", head_text)
    head_text = RE_BC_JSONLD.sub("", head_text)

    def _replace_link(match: re.Match) -> str:
        full = match.group(0)
        if is_canonical_or_hreflang_link(full):
            return ""
        return full

    head_text = RE_LINK_TAG_LINE.sub(_replace_link, head_text)
    return head_text


def build_breadcrumb_jsonld(page_path: str, info: dict, taxonomy: dict) -> dict | None:
    """Build Schema.org BreadcrumbList dict synced 1:1 with manifest."""
    tier = info["tier"]
    if tier not in (2, 3, 4):
        return None

    lang = info["lang"]
    items: list[tuple[str, str]] = []

    home = taxonomy["home"][lang]
    items.append((home["label"], abs_url(home["href"])))

    if tier >= 3:
        cat = taxonomy[info["category"]][lang]
        items.append((cat["label"], abs_url(cat["href"])))

    if tier == 4 and info.get("parent"):
        parent = info["parent"]
        parent_rel = posixpath.normpath(
            posixpath.join(posixpath.dirname(page_path), parent["href"])
        )
        items.append((parent["label"], abs_url(parent_rel)))

    items.append((info["title_short"], abs_url(page_path)))

    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": idx,
                "name": name,
                "item": url,
            }
            for idx, (name, url) in enumerate(items, start=1)
        ],
    }


def fix_html_lang(text: str, target_lang: str) -> str:
    """Ensure <html ... lang="th|en"> matches target_lang."""
    m = RE_HTML_TAG.search(text)
    if not m:
        return text
    attrs = m.group(1)
    if RE_LANG_ATTR.search(attrs):
        new_attrs = RE_LANG_ATTR.sub(f'lang="{target_lang}"', attrs, count=1)
    else:
        new_attrs = f' lang="{target_lang}"' + attrs
    new_tag = f"<html{new_attrs}>"
    return text[: m.start()] + new_tag + text[m.end() :]


def apply_to_file(page_path: str, info: dict, taxonomy: dict, all_pages: dict) -> str:
    fp = ROOT / page_path
    if not fp.exists():
        raise FileNotFoundError(f"Missing file from manifest: {page_path}")

    with fp.open("r", encoding="utf-8", newline="") as f:
        original = f.read()
    newline = "\r\n" if "\r\n" in original else "\n"
    text = original

    # 1. Fix <html lang="...">
    text = fix_html_lang(text, info["lang"])

    # 2. For the 4 meta-refresh redirect stubs (tier == "none"), keep redirect canonical intact
    if info["tier"] == "none":
        if text != original:
            with fp.open("w", encoding="utf-8", newline="") as f:
                f.write(text)
            return "updated"
        return "unchanged"

    # 3. Operate strictly inside <head>...</head>
    m_head_close = RE_HEAD_CLOSE.search(text)
    if not m_head_close:
        raise ValueError(f"No </head> found in {page_path}")

    head_part = text[: m_head_close.start()]
    rest_part = text[m_head_close.start() :]

    head_part = strip_head_seo_tags(head_part)

    # Build canonical + hreflang tags
    seo_lines: list[str] = []
    seo_lines.append("    <!-- Canonical & Hreflang -->")
    seo_lines.append(f'    <link rel="canonical" href="{abs_url(page_path)}">')

    pair = find_bilingual_pair(page_path, all_pages)
    if pair:
        th_path, en_path = pair
        th_url = abs_url(th_path)
        en_url = abs_url(en_path)
        seo_lines.append(f'    <link rel="alternate" hreflang="th" href="{th_url}">')
        seo_lines.append(f'    <link rel="alternate" hreflang="en" href="{en_url}">')
        seo_lines.append(f'    <link rel="alternate" hreflang="x-default" href="{th_url}">')

    # Build BreadcrumbList JSON-LD for tier 2/3/4
    bc_schema = build_breadcrumb_jsonld(page_path, info, taxonomy)
    if bc_schema is not None:
        json_str = json.dumps(bc_schema, ensure_ascii=False, indent=2)
        indented_json = "\n".join("    " + line for line in json_str.splitlines())
        seo_lines.append("    <!-- BreadcrumbList Schema.org -->")
        seo_lines.append('    <script type="application/ld+json" data-site-breadcrumb="true">')
        seo_lines.append(indented_json)
        seo_lines.append("    </script>")

    seo_block = newline.join(seo_lines) + newline
    if head_part and not head_part.endswith("\n"):
        seo_block = newline + seo_block

    text = head_part + seo_block + rest_part

    if text != original:
        with fp.open("w", encoding="utf-8", newline="") as f:
            f.write(text)
        return "updated"
    return "unchanged"


def main() -> int:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    taxonomy = manifest["taxonomy"]
    pages = manifest["pages"]

    counts = {"updated": 0, "unchanged": 0}
    stats = {"canonical": 0, "hreflang_paired": 0, "breadcrumb_jsonld": 0, "redirect_skipped": 0}

    for page_path, info in sorted(pages.items()):
        status = apply_to_file(page_path, info, taxonomy, pages)
        counts[status] += 1
        if info["tier"] == "none":
            stats["redirect_skipped"] += 1
        else:
            stats["canonical"] += 1
            if find_bilingual_pair(page_path, pages):
                stats["hreflang_paired"] += 1
            if info["tier"] in (2, 3, 4):
                stats["breadcrumb_jsonld"] += 1

    print(f"Processed {len(pages)} manifest pages:")
    print(f"  Status: updated={counts['updated']}, unchanged={counts['unchanged']}")
    print(
        f"  Applied: canonical={stats['canonical']}, hreflang_paired={stats['hreflang_paired']}, "
        f"breadcrumb_jsonld={stats['breadcrumb_jsonld']}, redirect_skipped={stats['redirect_skipped']}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
