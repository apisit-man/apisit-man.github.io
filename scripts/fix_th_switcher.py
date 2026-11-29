import glob
import re

for cat in ['games', 'gis', 'science', 'logic', 'ai', 'tools']:
    en_file = f'category-{cat}-en.html'
    with open(en_file, 'r', encoding='utf-8') as f:
        content = f.read()

    # In the language switcher block:
    # <a href="category-{cat}-en.html" class="... flex items-center gap-1" title="เปลี่ยนเป็นภาษาไทย (Switch to Thai)">
    pattern = rf'(<a\s+href=")category-{cat}-en\.html("[\s\S]*?title="เปลี่ยนเป็นภาษาไทย)'
    replacement = rf'\1category-{cat}.html\2'
    
    new_content, count = re.subn(pattern, replacement, content)
    if count > 0:
        with open(en_file, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Fixed TH switcher link in {en_file} ({count} replaced)")
    else:
        print(f"No match for TH switcher in {en_file}")
