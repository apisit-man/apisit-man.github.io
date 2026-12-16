#!/usr/bin/env python3
"""
Site-wide QA Quality Gate for apisit-man.github.io.

Zero-dependency (Python 3 stdlib) verification script checking:
  1. Breadcrumb <nav> presence, link resolution, language lock, layout safety, CSS links.
  2. Schema.org JSON-LD validity & BreadcrumbList 1:1 sync with HTML <nav>.
  3. Bilingual SEO meta parity (<html lang>, self-referencing canonical, reciprocal hreflang).
  4. Discovery files (sitemap.xml validity, 0 broken/duplicate/redirect URLs; robots.txt rules).

Usage:
  python scripts/verify_site_qa.py
  python scripts/verify_site_qa.py --verbose
"""

import argparse
import html
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import unquote

BASE_URL = "https://apisit-man.github.io/"
ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "scripts" / "site-ia-manifest.json"
SITEMAP_PATH = ROOT / "sitemap.xml"
ROBOTS_PATH = ROOT / "robots.txt"


def normalize_url_to_rel(url: str) -> str:
    """Convert an absolute site URL (ignoring #fragment and ?query) to a normalized POSIX relative path."""
    u = url.split("#")[0].split("?")[0].strip()
    if u.startswith(BASE_URL):
        rel = unquote(u[len(BASE_URL):])
    else:
        rel = unquote(u)
    if rel == "" or rel.endswith("/"):
        return rel + "index.html"
    return rel


def clean_text(raw_html: str) -> str:
    """Strip HTML tags, unescape entities, and normalize whitespace."""
    txt = re.sub(r"<[^>]+>", "", raw_html)
    txt = html.unescape(txt)
    return re.sub(r"\s+", " ", txt).strip()


def extract_canonical(txt: str):
    m = re.search(
        r'<link[^>]*\brel=["\']canonical["\'][^>]*\bhref=["\']([^"\']+)["\']',
        txt,
        re.I,
    )
    if not m:
        m = re.search(
            r'<link[^>]*\bhref=["\']([^"\']+)["\'][^>]*\brel=["\']canonical["\']',
            txt,
            re.I,
        )
    return m.group(1).strip() if m else None


def extract_hreflangs(txt: str):
    pairs = {}
    for m in re.finditer(r"<link\b[^>]*>", txt, re.I):
        tag = m.group(0)
        if not re.search(r'\brel=["\']alternate["\']', tag, re.I):
            continue
        m_hl = re.search(r'\bhreflang=["\']([^"\']+)["\']', tag, re.I)
        m_hr = re.search(r'\bhref=["\']([^"\']+)["\']', tag, re.I)
        if m_hl and m_hr:
            pairs[m_hl.group(1).lower()] = m_hr.group(1).strip()
    return pairs


def extract_breadcrumb_lists(txt: str, rel: str, errors: list):
    """Parse all JSON-LD scripts on page; record syntax errors and return list of BreadcrumbList objects."""
    bc_lists = []
    blocks = re.findall(
        r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
        txt,
        re.S | re.I,
    )
    for idx, blk in enumerate(blocks, 1):
        try:
            data = json.loads(blk.strip())
        except Exception as exc:
            errors.append(f"[JSON-LD] {rel}: invalid JSON in script #{idx}: {exc}")
            continue
        objs = data if isinstance(data, list) else [data]
        for obj in objs:
            if not isinstance(obj, dict):
                continue
            if "@graph" in obj and isinstance(obj["@graph"], list):
                for node in obj["@graph"]:
                    if isinstance(node, dict) and node.get("@type") == "BreadcrumbList":
                        bc_lists.append(node)
            elif obj.get("@type") == "BreadcrumbList":
                bc_lists.append(obj)
    return bc_lists


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify site-wide breadcrumbs, Schema.org, bilingual SEO, and sitemap.")
    parser.add_argument("--verbose", "-v", action="store_true", help="Print detailed per-gate counts.")
    args = parser.parse_args()

    if not MANIFEST_PATH.exists():
        print(f"FATAL: Missing manifest at {MANIFEST_PATH}")
        return 1

    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    pages = manifest["pages"]
    non_redirect_set = {k for k, v in pages.items() if v["tier"] != "none"}

    errors = []
    stats = {
        "pages": len(pages),
        "content_pages": 0,
        "bc_nav_ok": 0,
        "bc_schema_ok": 0,
        "canonical_ok": 0,
        "hreflang_pairs_checked": 0,
        "sitemap_urls": 0,
    }

    # --- Gates 1, 2, 3: Per-page HTML checks ---
    for rel, cfg in sorted(pages.items()):
        p = ROOT / rel
        if not p.exists():
            errors.append(f"[MANIFEST] Missing file on disk: {rel}")
            continue

        txt = p.read_text(encoding="utf-8", errors="replace")
        tier = cfg["tier"]
        arch = cfg["archetype"]
        lang = cfg["lang"]
        is_en = lang == "en"

        # 3a. <html lang> check
        m_lang = re.search(r'<html[^>]*\blang=["\']([^"\']+)["\']', txt, re.I)
        if not m_lang:
            errors.append(f"[LANG] {rel}: missing <html lang=...>")
        else:
            html_lang = m_lang.group(1).lower()
            if is_en and not html_lang.startswith("en"):
                errors.append(f"[LANG] {rel}: expected lang='en', got '{html_lang}'")
            elif not is_en and not html_lang.startswith("th"):
                errors.append(f"[LANG] {rel}: expected lang='th', got '{html_lang}'")

        # 2a. JSON-LD syntax + BreadcrumbList extraction
        bc_lists = extract_breadcrumb_lists(txt, rel, errors)

        # 1. Breadcrumb <nav> checks
        bc_navs = re.findall(
            r'<nav[^>]*aria-label=["\']Breadcrumb["\'][^>]*>(.*?)</nav>',
            txt,
            re.S | re.I,
        )

        if tier in (0, "none") or arch == "none":
            if len(bc_navs) != 0:
                errors.append(f"[BREADCRUMB] {rel}: expected 0 breadcrumbs (tier={tier}), found {len(bc_navs)}")
        else:
            stats["content_pages"] += 1
            if len(bc_navs) != 1:
                errors.append(f"[BREADCRUMB] {rel}: expected 1 Breadcrumb <nav>, found {len(bc_navs)}")
            else:
                bc_html = bc_navs[0]
                link_matches = re.findall(
                    r'<a[^>]*href=["\']([^"\']+)["\'][^>]*>(.*?)</a>',
                    bc_html,
                    re.S | re.I,
                )
                expected_links = tier - 1
                if len(link_matches) != expected_links:
                    errors.append(
                        f"[BREADCRUMB] {rel}: tier={tier} expects {expected_links} links, got {len(link_matches)}"
                    )

                html_items = []
                for h_raw, l_raw in link_matches:
                    clean_h = unquote(h_raw.split("#")[0].split("?")[0])
                    target = (p.parent / clean_h).resolve()
                    if not target.exists():
                        errors.append(f"[BREADCRUMB] {rel}: broken link '{h_raw}'")
                    else:
                        target_rel = target.relative_to(ROOT).as_posix()
                        html_items.append((clean_text(l_raw), target_rel))
                    if is_en and clean_h.endswith(".html") and not clean_h.endswith("-en.html"):
                        errors.append(f"[BREADCRUMB] {rel}: EN breadcrumb links to TH target '{h_raw}'")
                    if not is_en and clean_h.endswith("-en.html"):
                        errors.append(f"[BREADCRUMB] {rel}: TH breadcrumb links to EN target '{h_raw}'")

                m_cur = re.search(
                    r'<span[^>]*aria-current=["\']page["\'][^>]*>(.*?)</span>',
                    bc_html,
                    re.S | re.I,
                )
                if not m_cur:
                    errors.append(f"[BREADCRUMB] {rel}: missing aria-current='page'")
                else:
                    cur_txt = clean_text(m_cur.group(1))
                    if "..." in cur_txt or "…" in cur_txt:
                        errors.append(f"[BREADCRUMB] {rel}: raw ellipsis in aria-current: '{cur_txt}'")
                    if is_en and re.search(r"[\u0E00-\u0E7F]", cur_txt):
                        errors.append(f"[BREADCRUMB] {rel}: Thai chars in EN aria-current: '{cur_txt}'")
                    html_items.append((cur_txt, rel))

                if is_en and re.search(r"[\u0E00-\u0E7F]", clean_text(bc_html)):
                    errors.append(f"[BREADCRUMB] {rel}: Thai chars detected in EN breadcrumb")

                # Duplicate <nav> inside <main> on category pages
                if rel.startswith("category-"):
                    m_main = re.search(r"<main\b[^>]*>(.*?)</main>", txt, re.S | re.I)
                    if m_main and len(re.findall(r"<nav\b[^>]*>", m_main.group(1), re.I)) > 1:
                        errors.append(f"[BREADCRUMB] {rel}: duplicate <nav> inside <main>")

                # flex-row <main> trap check
                m_main_open = re.search(r"<main\b([^>]*)>", txt, re.I)
                if m_main_open and re.search(r"\b(?:md:|lg:|xl:)?flex-row\b", m_main_open.group(1)):
                    bc_pos = txt.find('aria-label="Breadcrumb"')
                    if bc_pos == -1:
                        bc_pos = txt.find("aria-label='Breadcrumb'")
                    if bc_pos > m_main_open.start():
                        errors.append(f"[LAYOUT] {rel}: Breadcrumb is inside flex-row <main>")

                # Archetype B/C stylesheet & class check
                if arch in ("B", "C"):
                    m_css = re.search(
                        r'<link[^>]*href=["\']([^"\']*assets/css/breadcrumb\.css[^"\']*)["\']',
                        txt,
                        re.I,
                    )
                    if not m_css:
                        errors.append(f"[CSS] {rel}: Archetype {arch} missing assets/css/breadcrumb.css")
                    else:
                        css_rel = m_css.group(1).split("?")[0]
                        if not (p.parent / css_rel).resolve().exists():
                            errors.append(f"[CSS] {rel}: broken breadcrumb.css path '{css_rel}'")
                    exp_cls = "site-bc--bar" if arch == "B" else "site-bc--pill"
                    m_nav_open = re.search(r'<nav[^>]*aria-label=["\']Breadcrumb["\'][^>]*>', txt, re.I)
                    if m_nav_open and exp_cls not in m_nav_open.group(0):
                        errors.append(f"[CSS] {rel}: Archetype {arch} nav missing class '{exp_cls}'")

                stats["bc_nav_ok"] += 1

                # 2b. BreadcrumbList JSON-LD 1:1 sync check
                if not bc_lists:
                    errors.append(f"[SCHEMA] {rel}: missing BreadcrumbList JSON-LD")
                else:
                    bc_obj = bc_lists[0]
                    elems = bc_obj.get("itemListElement", [])
                    if len(elems) != len(html_items):
                        errors.append(
                            f"[SCHEMA] {rel}: BreadcrumbList has {len(elems)} items, HTML <nav> has {len(html_items)}"
                        )
                    else:
                        synced = True
                        for idx, (el, (h_name, h_rel)) in enumerate(zip(elems, html_items), 1):
                            if el.get("position") != idx:
                                errors.append(f"[SCHEMA] {rel}: item #{idx} has position={el.get('position')}")
                                synced = False
                            if clean_text(str(el.get("name", ""))) != h_name:
                                errors.append(
                                    f"[SCHEMA] {rel}: item #{idx} name mismatch: JSON-LD='{el.get('name')}' vs HTML='{h_name}'"
                                )
                                synced = False
                            item_url = el.get("item")
                            if item_url:
                                if not str(item_url).startswith(BASE_URL):
                                    errors.append(f"[SCHEMA] {rel}: item #{idx} URL not absolute: '{item_url}'")
                                    synced = False
                                elif normalize_url_to_rel(str(item_url)) != h_rel:
                                    errors.append(
                                        f"[SCHEMA] {rel}: item #{idx} URL mismatch: JSON-LD='{item_url}' vs HTML='{h_rel}'"
                                    )
                                    synced = False
                        if synced:
                            stats["bc_schema_ok"] += 1

        # 3b. Canonical & Hreflang checks (non-redirect pages only)
        if tier != "none":
            can = extract_canonical(txt)
            if not can:
                errors.append(f"[SEO] {rel}: missing <link rel='canonical'>")
            else:
                if normalize_url_to_rel(can) != rel:
                    errors.append(f"[SEO] {rel}: canonical '{can}' does not self-reference '{rel}'")
                else:
                    stats["canonical_ok"] += 1

            # Reciprocal hreflang check for TH/EN pairs
            if is_en:
                th_rel = rel[:-8] + ".html"
                en_rel = rel
                has_pair = th_rel in non_redirect_set
            else:
                th_rel = rel
                en_rel = rel[:-5] + "-en.html"
                has_pair = en_rel in non_redirect_set

            if has_pair:
                stats["hreflang_pairs_checked"] += 1
                hls = extract_hreflangs(txt)
                for code, expected_rel in (("th", th_rel), ("en", en_rel), ("x-default", th_rel)):
                    if code not in hls:
                        errors.append(f"[HREFLANG] {rel}: missing hreflang='{code}'")
                    else:
                        got_rel = normalize_url_to_rel(hls[code])
                        if got_rel != expected_rel:
                            errors.append(
                                f"[HREFLANG] {rel}: hreflang='{code}' points to '{hls[code]}' (expected '{expected_rel}')"
                            )

    # --- Gate 4: sitemap.xml & robots.txt ---
    if not SITEMAP_PATH.exists():
        errors.append("[SITEMAP] sitemap.xml not found")
    else:
        try:
            tree = ET.parse(SITEMAP_PATH)
            ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
            seen_sm = {}
            for u in tree.findall("sm:url", ns):
                loc_el = u.find("sm:loc", ns)
                if loc_el is None or not loc_el.text:
                    errors.append("[SITEMAP] <url> missing <loc>")
                    continue
                loc = loc_el.text.strip()
                stats["sitemap_urls"] += 1
                norm = normalize_url_to_rel(loc)
                if norm in seen_sm:
                    errors.append(f"[SITEMAP] duplicate target '{norm}': {loc} vs {seen_sm[norm]}")
                else:
                    seen_sm[norm] = loc
                if not (ROOT / norm).exists():
                    errors.append(f"[SITEMAP] broken URL (404 on disk): {loc} -> {norm}")
                if norm in pages and pages[norm]["tier"] == "none":
                    errors.append(f"[SITEMAP] redirect stub listed in sitemap.xml: {loc}")
                if norm.startswith("google-apps-script/"):
                    errors.append(f"[SITEMAP] internal GAS file listed in sitemap.xml: {loc}")
        except ET.ParseError as exc:
            errors.append(f"[SITEMAP] XML parse error: {exc}")

    if not ROBOTS_PATH.exists():
        errors.append("[ROBOTS] robots.txt not found")
    else:
        rtxt = ROBOTS_PATH.read_text(encoding="utf-8", errors="replace")
        for req in ("Disallow: /admin.html", "Disallow: /backup/", "Disallow: /QuantumViz/", "Disallow: /google-apps-script/"):
            if req not in rtxt:
                errors.append(f"[ROBOTS] missing rule '{req}'")

    # --- Summary Output ---
    print(
        f"QA Summary: pages={stats['pages']}, content={stats['content_pages']}, "
        f"breadcrumbs_ok={stats['bc_nav_ok']}/{stats['content_pages']}, "
        f"schema_ok={stats['bc_schema_ok']}/{stats['content_pages']}, "
        f"canonical_ok={stats['canonical_ok']}/{len(non_redirect_set)}, "
        f"hreflang_checked={stats['hreflang_pairs_checked']}, "
        f"sitemap_urls={stats['sitemap_urls']}, "
        f"errors={len(errors)}"
    )
    if errors:
        limit = len(errors) if args.verbose else 40
        for e in errors[:limit]:
            print("  ERROR:", e)
        if len(errors) > limit:
            print(f"  ... and {len(errors) - limit} more errors (run with --verbose to see all)")
        return 1

    print("ALL QA GATES PASSED (0 errors).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
