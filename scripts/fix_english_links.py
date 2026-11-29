import glob
import re

categories = ['games', 'gis', 'science', 'logic', 'ai', 'tools']

def update_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original = content
    for cat in categories:
        # replace category-<cat>.html with category-<cat>-en.html
        # Note: avoid double replacing like category-<cat>-en-en.html
        pattern = rf'href="category-{cat}\.html"'
        replacement = f'href="category-{cat}-en.html"'
        content = re.sub(pattern, replacement, content)

    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated links in {filepath}")
    else:
        print(f"No changes needed in {filepath}")

# Update index-en.html
update_file('index-en.html')

# Update all category-*-en.html
for p in glob.glob('category-*-en.html'):
    update_file(p)
