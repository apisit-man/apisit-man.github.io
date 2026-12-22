---
name: website-breadcrumb-navigation
description: Standardize, implement, and verify hierarchical bilingual (TH/EN) Breadcrumb Navigation, BreadcrumbList Schema.org JSON-LD, and IA taxonomy across Apisit's personal website (apisit-man.github.io) using the manifest-driven 3-archetype system and automated QA gate.
---

# Website Breadcrumb Navigation & IA Standard (`apisit-man.github.io`)

Use this skill whenever adding, refactoring, or auditing **Hierarchical Breadcrumb Navigation**, **IA taxonomy**, or **BreadcrumbList Schema.org metadata** on any page of Apisit's personal website.

---

## 1. Single Source of Truth (Manifest-Driven Workflow)

Never guess a page's category with filename regexes or substring heuristics (which previously caused false positives like `rainthailand` → `ai` or `thai_word_guesing` → `ai`).

All public pages are governed by **`scripts/site-ia-manifest.json`**:
- **`taxonomy`**: Locks the single canonical Thai & English label and target URL for every hub.
- **`pages`**: Maps every public HTML path (POSIX relative path) to `{ lang, tier, category, title_short, archetype, theme }` (plus `parent` for Tier-4 subpages).

### Standard Workflow for Adding or Updating Pages
1. Add or update the page entry in `scripts/site-ia-manifest.json`.
2. Run `python scripts/apply_breadcrumbs.py` (idempotent) to inject/update `<nav aria-label="Breadcrumb">` and `assets/css/breadcrumb.css` links.
3. Run `python scripts/apply_seo_head.py` (idempotent) to sync `<html lang>`, `rel="canonical"`, reciprocal `hreflang` (`th`, `en`, `x-default`), and `BreadcrumbList` JSON-LD.
4. Run `python scripts/verify_site_qa.py` — **must pass with 0 errors** before committing or deploying.

---

## 2. Canonical 8-Hub Taxonomy (TH / EN — Zero Emojis)

All breadcrumb links **must** use these exact labels and targets from `scripts/site-ia-manifest.json` (no emojis in breadcrumb text, no ad-hoc label variants):

| Hub Key | Thai Label (`th`) | Thai Target | English Label (`en`) | English Target |
| :--- | :--- | :--- | :--- | :--- |
| `home` | `หน้าแรก` | `index.html` | `Home` | `index-en.html` |
| `ai` | `AI เพื่อการศึกษา` | `category-ai.html` | `Educational AI` | `category-ai-en.html` |
| `science` | `แบบจำลองวิทย์` | `category-science.html` | `Science & Medical 3D` | `category-science-en.html` |
| `logic` | `ตรรกะ & โค้ดดิ้ง` | `category-logic.html` | `Logic & Coding` | `category-logic-en.html` |
| `gis` | `ภูมิสารสนเทศและสิ่งแวดล้อม` | `category-gis.html` | `Geo-Informatics & Earth Data` | `category-gis-en.html` |
| `games` | `เกม 3D & สันทนาการ` | `category-games.html` | `3D Games & Arcade` | `category-games-en.html` |
| `tools` | `เครื่องมือช่วยสอน` | `category-tools.html` | `Teaching Tools` | `category-tools-en.html` |
| `research` | `บทความและงานวิจัย` | `research.html#articles` | `Research & Articles` | `research-en.html#articles` |

*(Adjust relative path prefix `./`, `../`, or `../../` based on folder depth.)*

---

## 3. Tier Rules & Exclusions

- **Tier `0` (No Breadcrumb):** `index.html`, `index-en.html`.
- **Tier `2` (`Home / Page`):** `category-*.html`, `about*.html`, `research*.html`, `sitemap*.html`. (Never keep duplicate legacy `<!-- Breadcrumbs -->` blocks on `category-*.html`.)
- **Tier `3` (`Home / Category / Page`):** All articles, apps, simulations, tools, and games.
- **Tier `4` (`Home / Category / Parent App / Subpage`):** Nested subpages such as `applications/scamper-game/{how-to-play,privacy}*.html` (using the manifest's `parent: { label, href }`).
- **Tier `"none"` / Explicit Exclusions (No Breadcrumb):**
  - Meta-refresh redirect stubs (`learning games/arrow_puzzle/index.html`, `learning games/maze-puzzle/index.html`, `learning games/slidding_puzzle/index.html`, `projects/pendulum/index.html`).
  - Private/internal pages: `admin*.html`, `*/dist/`, `generate-facebook-poster.html`, `google-apps-script/`, `backup/`, `RESEARCH_REPORT.html`, `Electronics_Lab_Antigravity_Plan.html`.

### Clean Title Rule (`title_short`)
- Use concise, human-readable titles (~55 chars max).
- **Never** bake literal `...` ellipses or author suffixes (`- อภิสิทธิ์ ธงไชย`, `| Apisit Tongchai`) into `aria-current="page"`. Let CSS `text-overflow: ellipsis` handle narrow viewports.

---

## 4. The 3-Archetype Visual System (`assets/css/breadcrumb.css`)

One layout does not fit editorial articles, split-pane dashboards, and 3D WebGL games. Use the shared zero-dependency stylesheet **`assets/css/breadcrumb.css`** (strictly `.site-bc*`-scoped so it never conflicts with app CSS) for Archetypes B and C. It also renders a crisp, theme-matched **Home icon** via CSS `mask` (`::before` on `.site-bc > .site-bc__link:first-child`) using `currentColor`, keeping HTML and `BreadcrumbList` JSON-LD text free of emojis or extra icon markup.

| Archetype | Applies To | Placement & Layout Contract | Theme & Mobile Behavior |
| :--- | :--- | :--- | :--- |
| **A. Editorial & Directory** | `articles/*`, `category-*.html`, `about*`, `research*`, `sitemap*`, standard vertical Tailwind apps | Inside `<main>` **only when `<main>` is vertical (`block` / `flex-col`)**. | Tailwind inline trail (`mb-5 flex items-center gap-2 text-xs sm:text-sm min-w-0`), `shrink-0` on links, `truncate` on `aria-current="page"`, full Light/Dark tokens (`dark:text-slate-400`, `dark:text-slate-200`). |
| **B. App Sub-Header Strip** | `flex-row` / `md:flex-row` / `lg:flex-row` `<main>` apps (`bkk-flood-map*`, `gravity-and-orbits*`, `pendulum*`, `sliding-puzzle*`), always-dark apps (`quiz*`, `photoelectriceffect`), scrollable utility apps | **NEVER inside a `flex-row` `<main>`.** Place as a full-width `36px` (`min-height: 36px; flex-shrink: 0`) `.site-bc--bar` strip **between `</header>` and `<main>`** (or top of `<body>` if no `<header>`). | Uses `.site-bc--light`, `.site-bc--dark`, or `.site-bc--dual` (`html.dark` / `html[data-theme="dark"]`). Guarantees WCAG contrast on always-dark pages without relying on Tailwind `dark:` mode. |
| **C. Adaptive Glass Pill** | `100vh`/`100dvh` `overflow: hidden` WebGL, 3D, and Canvas games (`circuit-racing*`, `ferrari-sf90*`, `mars-hexapod*`, `human-atlas*`, `arrow-puzzle`, `rainthailand*`, etc.) | Fixed floating pill (`.site-bc--pill`, `position: fixed; top: max(10px, env(safe-area-inset-top)); left: max(10px, env(safe-area-inset-left)); z-index: 60`) — **zero layout shift and zero vertical height stolen**. | Frosted glass `.site-bc--light` or `.site-bc--dark`. Auto-hides in `:fullscreen`, `:-webkit-full-screen`, `body.is-playing`, and `@media print`. On `<= 480px` mobile, collapses to compact `Home / Category` pill (`<= 210px`) so top-right game HUDs stay unobstructed. |

### Archetype A Reference Template (Tailwind)
```html
<!-- Breadcrumb Navigation -->
<nav aria-label="Breadcrumb" class="mb-5 flex items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 min-w-0">
    <a href="../index.html" class="hover:text-brand-600 dark:hover:text-brand-400 transition-colors shrink-0">หน้าแรก</a>
    <span aria-hidden="true" class="text-slate-400 dark:text-slate-600 shrink-0">/</span>
    <a href="../research.html#articles" class="hover:text-brand-600 dark:hover:text-brand-400 transition-colors shrink-0">บทความและงานวิจัย</a>
    <span aria-hidden="true" class="text-slate-400 dark:text-slate-600 shrink-0">/</span>
    <span class="text-slate-700 dark:text-slate-200 font-medium truncate" aria-current="page">ชื่อหน้าปัจจุบัน</span>
</nav>
```

### Archetype B / C Reference Template (`assets/css/breadcrumb.css`)
```html
<!-- In <head> -->
<link rel="stylesheet" href="../../assets/css/breadcrumb.css">

<!-- Archetype B (between </header> and <main>) or Archetype C (top of <body>) -->
<nav aria-label="Breadcrumb" class="site-bc site-bc--bar site-bc--dark">
    <a href="../../index.html" class="site-bc__link">หน้าแรก</a>
    <span aria-hidden="true" class="site-bc__sep">/</span>
    <a href="../../category-science.html" class="site-bc__link">แบบจำลองวิทย์</a>
    <span aria-hidden="true" class="site-bc__sep site-bc__sep-last">/</span>
    <span class="site-bc__current" aria-current="page">ชื่อหน้าปัจจุบัน</span>
</nav>
```

---

## 5. Mandatory SEO & Bilingual Parity Rules

Every canonical public page managed by `scripts/apply_seo_head.py` must enforce:
1. **`BreadcrumbList` JSON-LD:** On all Tier 2, 3, and 4 content pages, inject a single `<script type="application/ld+json" data-site-breadcrumb="true">` in `<head>` whose `itemListElement` matches the HTML `<nav aria-label="Breadcrumb">` labels and absolute `https://apisit-man.github.io/...` URLs 1:1.
2. **Self-Referencing Canonical:** Every non-redirect public page has `<link rel="canonical" href="https://apisit-man.github.io/<path>">` (`index.html` → `https://apisit-man.github.io/`). Redirect stubs retain their target canonical and are excluded from `sitemap.xml`.
3. **Reciprocal `hreflang`:** Every TH/EN pair (`foo.html` ↔ `foo-en.html`) has non-duplicated reciprocal `hreflang="th"`, `hreflang="en"`, and `hreflang="x-default"` (pointing `x-default` to the Thai/default URL).
4. **`<html lang>` Lock:** Thai default pages must declare `<html lang="th">`; English `-en.html` pages must declare `<html lang="en">`.
5. **Strict Language Isolation:** Thai breadcrumbs link only to Thai hubs; `-en.html` breadcrumbs link only to `-en.html` hubs with zero Thai text leakage.

---

## 6. Automated Quality Gate (Pre-Commit / Pre-Deploy)

Before every commit or push to `origin main`, run:

```powershell
python scripts/verify_site_qa.py
```

The QA gate verifies **with 0 errors**:
- Exactly 1 `<nav aria-label="Breadcrumb">` on all Tier 2–4 pages and 0 on Tier 0 / redirect stubs.
- Zero breadcrumbs inside `flex-row` `<main>` containers, zero legacy inline dark bars, zero raw `...` ellipses.
- 100% of breadcrumb `href`s and `assets/css/breadcrumb.css` links resolve on disk.
- Valid JSON-LD syntax on all pages + `BreadcrumbList` present and synced 1:1 with HTML `<nav>` on all content pages.
- `<html lang>`, self-referencing `canonical`, and reciprocal `hreflang` (`th`, `en`, `x-default`) valid across all pages and TH/EN pairs.
- `sitemap.xml` parses cleanly with 0 broken local paths, 0 duplicate root entries, and 0 redirect stubs.
