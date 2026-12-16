---
name: website-breadcrumb-navigation
description: Standardize and implement 3-tier bilingual (TH/EN) Breadcrumb Navigation across Dr. Apisit's personal website (apisit-man.github.io) for articles, learning games, apps, and category pages. Use whenever adding, refactoring, or auditing hierarchical back-navigation ("หน้าแรก / หมวดหมู่ / หน้าปัจจุบัน" or "Home / Category / Current Page") on any section of the website.
---

# Website Breadcrumb Navigation Standard (`apisit-man.github.io`)

Use this skill whenever adding or refactoring **3-Tier Hierarchical Breadcrumb Navigation** across any category of Dr. Apisit's personal website.

## 1. Standard 3-Tier Hierarchy

Every content page (article, game, app, project, tool) must display a consistent 3-tier breadcrumb trail directly inside `<main>` (above `<article>` or the main content container):

- **Thai (`*.html`):** `หน้าแรก` `/` `[ชื่อหมวดหมู่]` `/` `[ชื่อหน้าปัจจุบัน]`
- **English (`*-en.html`):** `Home` `/` `[Category Name]` `/` `[Current Page Title]`

## 2. Category Mapping Table (TH / EN)

| Content Folder / Type | Thai Category Label & Target | English Category Label & Target |
| :--- | :--- | :--- |
| `articles/` | `บทความและงานวิจัย` (`../research.html#articles`) | `Research & Articles` (`../research-en.html#articles`) |
| `learning games/` | `เกมการเรียนรู้` (`../category-games.html`) | `Learning Games` (`../category-games-en.html`) |
| AI Apps (`applications/`, `projects/`) | `ปัญญาประดิษฐ์ (AI)` (`../category-ai.html`) | `Artificial Intelligence` (`../category-ai-en.html`) |
| Science & Physics Sims | `วิทยาศาสตร์และฟิสิกส์` (`../category-science.html`) | `Science & Physics` (`../category-science-en.html`) |
| Logic & Math Puzzles | `ตรรกะและคณิตศาสตร์` (`../category-logic.html`) | `Logic & Math` (`../category-logic-en.html`) |
| GIS & Maps | `ภูมิสารสนเทศ (GIS)` (`../category-gis.html`) | `GIS & Maps` (`../category-gis-en.html`) |
| Utilities & Tools | `เครื่องมือและนวัตกรรม` (`../category-tools.html`) | `Tools & Utilities` (`../category-tools-en.html`) |

*(Adjust relative path `../` or `../../` based on folder depth.)*

## 3. Standard HTML & Tailwind Template

Insert directly inside `<main ...>` above the main content card:

```html
        <!-- Breadcrumb Navigation -->
        <nav aria-label="Breadcrumb" class="mb-5 flex items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <a href="../index.html" class="hover:text-brand-600 dark:hover:text-brand-400 transition-colors shrink-0">หน้าแรก</a>
            <span aria-hidden="true" class="text-slate-400 dark:text-slate-600">/</span>
            <a href="../research.html#articles" class="hover:text-brand-600 dark:hover:text-brand-400 transition-colors shrink-0">บทความและงานวิจัย</a>
            <span aria-hidden="true" class="text-slate-400 dark:text-slate-600">/</span>
            <span class="text-slate-700 dark:text-slate-200 font-medium truncate" aria-current="page">ชื่อหน้าปัจจุบัน</span>
        </nav>
```

### Design & Accessibility Rules
1. **Responsive Truncation:** Use `shrink-0` on `Home` and `Category` links, and `truncate` on the final `aria-current="page"` span so long titles never overflow on mobile.
2. **Dark Mode:** Always include `dark:text-slate-400`, `dark:hover:text-brand-400`, and `dark:text-slate-200` for seamless Light/Dark mode support.
3. **Non-Destructive:** Do not alter existing navbar, hero, or article card layouts.
4. **Idempotent:** Always check for `aria-label="Breadcrumb"` before inserting so breadcrumbs are never duplicated.

## 4. Verification Checklist
- Confirm every target `.html` file in the category has `aria-label="Breadcrumb"`.
- Confirm Thai pages link to `index.html` and Thai category pages, while `-en.html` pages link to `index-en.html` and `-en.html` category pages.
- Commit and push changes to `origin main` when deploying.
