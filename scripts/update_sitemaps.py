import re

# 1. Update sitemap.xml
with open('sitemap.xml', 'r', encoding='utf-8') as f:
    xml_content = f.read()

# Check if other English category portals are already in sitemap.xml
cat_info = [
    ('category-gis', 'category-gis-en.html', '2026-11-29', '0.85'),
    ('category-science', 'category-science-en.html', '2026-11-29', '0.85'),
    ('category-logic', 'category-logic-en.html', '2026-11-29', '0.85'),
    ('category-ai', 'category-ai-en.html', '2026-11-29', '0.85'),
    ('category-tools', 'category-tools-en.html', '2026-11-29', '0.85')
]

for cat_name, en_file, lastmod, prio in cat_info:
    if f'<loc>https://apisit-man.github.io/{en_file}</loc>' not in xml_content:
        # insert after category-<cat>.html
        pattern = rf'(<loc>https://apisit-man\.github\.io/{cat_name}\.html</loc>\s*<lastmod>.*?</lastmod>\s*<changefreq>.*?</changefreq>\s*<priority>.*?</priority>\s*</url>)'
        replacement = rf'\1\n    <url>\n        <loc>https://apisit-man.github.io/{en_file}</loc>\n        <lastmod>{lastmod}</lastmod>\n        <changefreq>weekly</changefreq>\n        <priority>{prio}</priority>\n    </url>'
        xml_content = re.sub(pattern, replacement, xml_content)

with open('sitemap.xml', 'w', encoding='utf-8') as f:
    f.write(xml_content)
print("Updated sitemap.xml")

# 2. Update sitemap.html
with open('sitemap.html', 'r', encoding='utf-8') as f:
    html_content = f.read()

# Add English companion links under each Thai category in sitemap.html
sitemap_additions = [
    ('category-gis.html', '''                        <li>
                            <a href="category-gis-en.html" class="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 group transition-colors">
                                <span class="font-medium text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">🌍 Geo-Informatics & Earth Data (English)</span>
                                <span class="text-[11px] px-1.5 py-0.2 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-bold">2 Items</span>
                            </a>
                        </li>'''),
    ('category-science.html', '''                        <li>
                            <a href="category-science-en.html" class="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 group transition-colors">
                                <span class="font-medium text-slate-800 dark:text-slate-200 group-hover:text-cyan-600 dark:group-hover:text-cyan-400">⚛️ Science & Medical 3D (English)</span>
                                <span class="text-[11px] px-1.5 py-0.2 rounded bg-cyan-100 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 font-bold">15 Items</span>
                            </a>
                        </li>'''),
    ('category-logic.html', '''                        <li>
                            <a href="category-logic-en.html" class="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 group transition-colors">
                                <span class="font-medium text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">🧩 Logic & Coding (English)</span>
                                <span class="text-[11px] px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold">16 Items</span>
                            </a>
                        </li>'''),
    ('category-ai.html', '''                        <li>
                            <a href="category-ai-en.html" class="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 group transition-colors">
                                <span class="font-medium text-slate-800 dark:text-slate-200 group-hover:text-purple-600 dark:group-hover:text-purple-400">🤖 Educational AI (English)</span>
                                <span class="text-[11px] px-1.5 py-0.2 rounded bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-bold">2 Items</span>
                            </a>
                        </li>'''),
    ('category-tools.html', '''                        <li>
                            <a href="category-tools-en.html" class="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 group transition-colors">
                                <span class="font-medium text-slate-800 dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-400">🛠️ Teaching Tools (English)</span>
                                <span class="text-[11px] px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold">8 Items</span>
                            </a>
                        </li>''')
]

for target_file, companion_block in sitemap_additions:
    en_target = target_file.replace('.html', '-en.html')
    if en_target not in html_content:
        # find the </li> for target_file
        # Look for <a href="target_file" ... </a>\s*</li>
        pattern = rf'(<a href="{target_file}"[\s\S]*?</a>\s*</li>)'
        replacement = rf'\1\n{companion_block}'
        html_content = re.sub(pattern, replacement, html_content)

with open('sitemap.html', 'w', encoding='utf-8') as f:
    f.write(html_content)
print("Updated sitemap.html")
