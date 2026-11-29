import re

def process_science():
    with open('category-science.html', 'r', encoding='utf-8') as f:
        html = f.read()

    # Add EN switcher & redirect to Thai version if not already present
    if 'category-science-en.html' not in html:
        redirect_code = '''    <!-- Language & Theme Switcher Init script -->
    <script>
        if (new URLSearchParams(window.location.search).get('lang') === 'en') {
            window.location.replace('category-science-en.html');
        }

        if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    </script>'''
        html_th = re.sub(r'<!-- Theme Switcher Init script -->\s*<script>.*?</script>', redirect_code, html, flags=re.DOTALL)
        
        lang_btn_th = '''                <!-- Language Switcher -->
                <a href="category-science-en.html" class="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex items-center gap-1" title="Switch to English (เปลี่ยนเป็นภาษาอังกฤษ)">
                    <span>🇬🇧</span>
                    <span class="hidden sm:inline">EN</span>
                </a>
'''
        html_th = html_th.replace('<!-- Theme Toggle Button -->', lang_btn_th + '                <!-- Theme Toggle Button -->')
        with open('category-science.html', 'w', encoding='utf-8') as f:
            f.write(html_th)
        print("Updated category-science.html with EN switcher")

    # Now create English version
    en = html.replace('<html lang="th"', '<html lang="en"')
    en = en.replace('<title>แบบจำลองวิทยาศาสตร์ (Science Simulations 3D) - ดร.อภิสิทธิ์ ธงไชย</title>',
                    '<title>Science Simulations & 3D Virtual Labs - Dr. Apisit Tongchai</title>')
    en = en.replace('คลังแบบจำลองวิทยาศาสตร์และฟิสิกส์เสมือนจริง 3 มิติ การแทรกสอดของคลื่น กายวิภาคศาสตร์มนุษย์ หุ่นยนต์สำรวจดาวอังคาร และห้องทดลองโฟโตอิเล็กทริก',
                    'Interactive 3D virtual physics simulations, wave interference laboratory, gross human anatomy 3D, planetary robotics, and photoelectric effect virtual experiments.')
    en = en.replace('ดร.อภิสิทธิ์ ธงไชย', 'Dr. Apisit Tongchai')
    en = en.replace('https://apisit-man.github.io/category-science.html', 'https://apisit-man.github.io/category-science-en.html')

    # Nav
    en = en.replace('href="index.html"', 'href="index-en.html"')
    en = en.replace('<span>กลับหน้าแรก</span>', '<span>Home</span>')
    en = en.replace('<span>หน้าแรก</span>', '<span>Home</span>')
    en = en.replace('คลังสื่อทั้งหมด', 'All Resources')
    en = en.replace('คลังสื่อการสอน', 'Learning Resources')
    en = en.replace('แผนผังเว็บ', 'Sitemap')
    en = en.replace('<span>⚛️</span> <span>แบบจำลองวิทย์</span>', '<span>⚛️</span> <span>Science Models</span>')
    en = en.replace('<span class="text-slate-800 dark:text-slate-200 font-semibold">แบบจำลองวิทย์</span>',
                    '<span class="text-slate-800 dark:text-slate-200 font-semibold">Science Models</span>')

    # Switcher button in EN
    lang_btn_en = '''                <!-- Language Switcher -->
                <a href="category-science.html" class="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex items-center gap-1" title="เปลี่ยนเป็นภาษาไทย (Switch to Thai)">
                    <span>🇹🇭</span>
                    <span class="hidden sm:inline">TH</span>
                </a>
'''
    en = en.replace('<!-- Theme Toggle Button -->', lang_btn_en + '                <!-- Theme Toggle Button -->')

    # Hero
    en = en.replace('<span>หมวดหมู่ผลงาน</span>', '<span>Category Showcase</span>')
    en = en.replace('แบบจำลองวิทยาศาสตร์ 3D', 'Science Simulations & 3D Virtual Labs')
    en = en.replace('Science Simulations & Virtual Labs', 'Science Simulations & 3D Interactive Virtual Labs')
    en = en.replace('คลังแบบจำลองเสมือนจริงทางฟิสิกส์และชีววิทยา กายวิภาคศาสตร์ 3 มิติ ห้องทดลองการแทรกสอดของคลื่น ระบบหุ่นยนต์สำรวจอวกาศ และการเคลื่อนที่วิถีโค้ง เพื่อสนับสนุนการจัดการเรียนรู้สะเต็มศึกษา (STEM Education)',
                    'Interactive 3D virtual physics and biology simulations: Gross human anatomy 3D, wave interference tank, Chryse Planitia Mars rover robotics, projectile motion, and photoelectric quantum physics engineered for active STEM education.')
    en = en.replace('ค้นหาเฉพาะในหมวดนี้:', 'Search in this category:')
    en = en.replace('placeholder="🔍 พิมพ์คำค้นหา..."', 'placeholder="🔍 Search science models (e.g., wave, anatomy, mars)..."')

    # Category Chips
    old_chips = '''            <span class="text-slate-400 dark:text-slate-500 whitespace-nowrap">หมวดหมู่อื่นๆ:</span>
            <span class="px-3 py-1.5 rounded-xl bg-cyan-600 text-white font-bold">⚛️ แบบจำลองวิทย์ (ปัจจุบัน)</span>
            <a href="category-games.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🎮 เกม 3D & สันทนาการ (3)</a>
            <a href="category-gis.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🌍 ภูมิสารสนเทศฯ (2)</a>
            <a href="category-logic.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🧩 ตรรกะ & โค้ดดิ้ง (17)</a>
            <a href="category-ai.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🤖 AI เพื่อการศึกษา (4)</a>
            <a href="category-tools.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🛠️ เครื่องมือช่วยสอน (9)</a>'''

    new_chips = '''            <span class="text-slate-400 dark:text-slate-500 whitespace-nowrap">Other Categories:</span>
            <span class="px-3 py-1.5 rounded-xl bg-cyan-600 text-white font-bold">⚛️ Science Models (Current)</span>
            <a href="category-games-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🎮 3D Games (7)</a>
            <a href="category-gis-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🌍 GIS & Environment (2)</a>
            <a href="category-logic-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🧩 Logic & Coding (16)</a>
            <a href="category-ai-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🤖 AI in Education (2)</a>
            <a href="category-tools-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🛠️ Teaching Tools (8)</a>'''

    en = en.replace(old_chips, new_chips)

    # Empty State & Footer
    en = en.replace('ไม่พบผลงานที่ตรงกับคำค้นหา', 'No science models match your search')
    en = en.replace('ลองเปลี่ยนคำค้นหา หรือกดล้างการค้นหาเพื่อดูผลงานทั้งหมด', 'Try a different keyword or clear the search to view all models.')
    en = en.replace('แสดงผลงานทั้งหมดในหมวดนี้', 'Show All Models in this Category')
    en = en.replace('นักวิจัยและนักการศึกษา', 'Educator & Researcher')
    en = en.replace('คลังสื่อและนวัตกรรมการเรียนรู้เชิงปฏิสัมพันธ์ (Interactive Learning Innovations)',
                    'Classroom Interactive Tools & Educational Innovations')
    en = en.replace('เกี่ยวกับฉัน', 'About Me')
    en = en.replace('`แสดงผล ${visible} จาก ${totalItems} รายการ`', '`Showing ${visible} of ${totalItems} models`')

    # Common buttons
    en = en.replace('เริ่มทดลองวงจร 3D', 'Launch 3D Circuit Lab')
    en = en.replace('เริ่มทดลองวงจรไฟฟ้า', 'Launch Electronics Lab')
    en = en.replace('เปิดห้องทดลองคลื่น', 'Open Wave Lab 2D/3D')
    en = en.replace('เปิดโมเดล 3D กายวิภาค', 'Open 3D Skeleton Model')
    en = en.replace('เริ่มภารกิจสำรวจดาวอังคาร', 'Launch Mars ARES-6 Mission')
    en = en.replace('เปิดห้องทดลองโฟโตอิเล็กทริก', 'Open Photoelectric Lab')
    en = en.replace('เริ่มสร้างรถไฟเหาะ 3D', 'Build 3D Roller Coaster')
    en = en.replace('เปิดตัวจำลองการเคลื่อนที่', 'Open Projectile Simulator')
    en = en.replace('เริ่มภารกิจวิศวกรอวกาศ', 'Launch Space Engineer Challenge')
    en = en.replace('เปิดตัวจำลองการแกว่ง', 'Open Pendulum Simulator')
    en = en.replace('เปิดแบบจำลองวงโคจร', 'Open Gravity & Orbits Sim')
    en = en.replace('เริ่มภารกิจนักบินอวกาศ', 'Launch Physics Flight Sim')
    en = en.replace('เริ่มเล่นเกมชักเย่อ', 'Launch STEM Tug of War')
    en = en.replace('เริ่มเล่นเกมจับคู่แรงเสียดทาน', 'Play Friction Match')
    en = en.replace('เริ่มประลองความไวแยกหมวด', 'Play Science Sort Sprint')

    with open('category-science-en.html', 'w', encoding='utf-8') as f:
        f.write(en)
    print("Created category-science-en.html successfully!")

def process_logic():
    with open('category-logic.html', 'r', encoding='utf-8') as f:
        html = f.read()

    # Add EN switcher & redirect to Thai version if not already present
    if 'category-logic-en.html' not in html:
        redirect_code = '''    <!-- Language & Theme Switcher Init script -->
    <script>
        if (new URLSearchParams(window.location.search).get('lang') === 'en') {
            window.location.replace('category-logic-en.html');
        }

        if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    </script>'''
        html_th = re.sub(r'<!-- Theme Switcher Init script -->\s*<script>.*?</script>', redirect_code, html, flags=re.DOTALL)
        
        lang_btn_th = '''                <!-- Language Switcher -->
                <a href="category-logic-en.html" class="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex items-center gap-1" title="Switch to English (เปลี่ยนเป็นภาษาอังกฤษ)">
                    <span>🇬🇧</span>
                    <span class="hidden sm:inline">EN</span>
                </a>
'''
        html_th = html_th.replace('<!-- Theme Toggle Button -->', lang_btn_th + '                <!-- Theme Toggle Button -->')
        with open('category-logic.html', 'w', encoding='utf-8') as f:
            f.write(html_th)
        print("Updated category-logic.html with EN switcher")

    # Now create English version
    en = html.replace('<html lang="th"', '<html lang="en"')
    en = en.replace('<title>ตรรกะ & โค้ดดิ้ง (Logic & Coding Games) - ดร.อภิสิทธิ์ ธงไชย</title>',
                    '<title>Logic, Algorithms & Coding Games - Dr. Apisit Tongchai</title>')
    en = en.replace('คลังเกมตรรกะ ปริศนาขั้นตอนวิธี และเกมโค้ดดิ้งเพื่อฝึกการคิดเชิงคำนวณ (Computational Thinking) สำหรับนักเรียนระดับประถมศึกษาและมัธยมศึกษา',
                    'Collection of logic puzzles, algorithmic reasoning challenges, and coding games designed to cultivate Computational Thinking across K-12 education.')
    en = en.replace('ดร.อภิสิทธิ์ ธงไชย', 'Dr. Apisit Tongchai')
    en = en.replace('https://apisit-man.github.io/category-logic.html', 'https://apisit-man.github.io/category-logic-en.html')

    # Nav
    en = en.replace('href="index.html"', 'href="index-en.html"')
    en = en.replace('<span>กลับหน้าแรก</span>', '<span>Home</span>')
    en = en.replace('<span>หน้าแรก</span>', '<span>Home</span>')
    en = en.replace('คลังสื่อทั้งหมด', 'All Resources')
    en = en.replace('คลังสื่อการสอน', 'Learning Resources')
    en = en.replace('แผนผังเว็บ', 'Sitemap')
    en = en.replace('<span>🧩</span> <span>ตรรกะ & โค้ดดิ้ง</span>', '<span>🧩</span> <span>Logic & Coding</span>')
    en = en.replace('<span class="text-slate-800 dark:text-slate-200 font-semibold">ตรรกะ & โค้ดดิ้ง</span>',
                    '<span class="text-slate-800 dark:text-slate-200 font-semibold">Logic & Coding</span>')

    # Switcher button in EN
    lang_btn_en = '''                <!-- Language Switcher -->
                <a href="category-logic.html" class="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex items-center gap-1" title="เปลี่ยนเป็นภาษาไทย (Switch to Thai)">
                    <span>🇹🇭</span>
                    <span class="hidden sm:inline">TH</span>
                </a>
'''
    en = en.replace('<!-- Theme Toggle Button -->', lang_btn_en + '                <!-- Theme Toggle Button -->')

    # Hero
    en = en.replace('<span>หมวดหมู่ผลงาน</span>', '<span>Category Showcase</span>')
    en = en.replace('ตรรกะ & โค้ดดิ้ง (Computational Thinking)', 'Logic, Algorithms & Coding Games')
    en = en.replace('Logic, Algorithms & Coding Games', 'Logic, Algorithms & Computational Thinking Games')
    en = en.replace('คลังเกมตรรกะ ปริศนาขั้นตอนวิธี และเกมโค้ดดิ้งเพื่อฝึกทักษะการคิดเชิงคำนวณ (Computational Thinking) สำหรับนักเรียนระดับประถมศึกษาและมัธยมศึกษา พัฒนาด้วยเทคโนโลยีเว็บสมัยใหม่',
                    'Collection of logic puzzles, algorithmic reasoning games, and coding simulations cultivating Computational Thinking for K-12 students. Built with modern web standards.')
    en = en.replace('ค้นหาเฉพาะในหมวดนี้:', 'Search in this category:')
    en = en.replace('placeholder="🔍 พิมพ์คำค้นหา..."', 'placeholder="🔍 Search logic games (e.g., maze, coding, sudoku)..."')

    # Category Chips
    old_chips = '''            <span class="text-slate-400 dark:text-slate-500 whitespace-nowrap">หมวดหมู่อื่นๆ:</span>
            <span class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold">🧩 ตรรกะ & โค้ดดิ้ง (ปัจจุบัน)</span>
            <a href="category-games.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🎮 เกม 3D & สันทนาการ (3)</a>
            <a href="category-gis.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🌍 ภูมิสารสนเทศฯ (2)</a>
            <a href="category-science.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">⚛️ แบบจำลองวิทย์ (12)</a>
            <a href="category-ai.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🤖 AI เพื่อการศึกษา (4)</a>
            <a href="category-tools.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🛠️ เครื่องมือช่วยสอน (9)</a>'''

    new_chips = '''            <span class="text-slate-400 dark:text-slate-500 whitespace-nowrap">Other Categories:</span>
            <span class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold">🧩 Logic & Coding (Current)</span>
            <a href="category-games-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🎮 3D Games (7)</a>
            <a href="category-gis-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🌍 GIS & Environment (2)</a>
            <a href="category-science-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">⚛️ Science Models (15)</a>
            <a href="category-ai-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🤖 AI in Education (2)</a>
            <a href="category-tools-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🛠️ Teaching Tools (8)</a>'''

    en = en.replace(old_chips, new_chips)

    # Empty State & Footer
    en = en.replace('ไม่พบผลงานที่ตรงกับคำค้นหา', 'No logic games match your search')
    en = en.replace('ลองเปลี่ยนคำค้นหา หรือกดล้างการค้นหาเพื่อดูผลงานทั้งหมด', 'Try a different keyword or clear the search to view all games.')
    en = en.replace('แสดงผลงานทั้งหมดในหมวดนี้', 'Show All Games in this Category')
    en = en.replace('นักวิจัยและนักการศึกษา', 'Educator & Researcher')
    en = en.replace('คลังสื่อและนวัตกรรมการเรียนรู้เชิงปฏิสัมพันธ์ (Interactive Learning Innovations)',
                    'Classroom Interactive Tools & Educational Innovations')
    en = en.replace('เกี่ยวกับฉัน', 'About Me')
    en = en.replace('`แสดงผล ${visible} จาก ${totalItems} รายการ`', '`Showing ${visible} of ${totalItems} games`')

    # Common buttons
    en = en.replace('เริ่มเล่นเกมเชื่อมต่อพลังงาน', 'Play Cyber Pipe Game')
    en = en.replace('เริ่มเล่นเกมผจญภัยโค้ดดิ้ง', 'Start CodeQuest Adventure')
    en = en.replace('เปิดระบบสร้างและเล่นเขาวงกต', 'Open Smart Maze Suite')
    en = en.replace('เริ่มเล่นเกมปลดล็อกลูกศร', 'Play Arrow Escape Puzzle')
    en = en.replace('เริ่มเล่นเกมแยกหมวดหมู่', 'Play Sorting Challenge')
    en = en.replace('เริ่มเล่นเกมลากเส้นนีออน', 'Play Neon Path Puzzle')
    en = en.replace('เริ่มเล่นเกมลากเส้นรวดเดียว', 'Play One Stroke Adventure')
    en = en.replace('เริ่มเล่นเกม Sudoku', 'Play Sudoku')
    en = en.replace('เริ่มเล่นเกม Takuzu', 'Play Takuzu Grid')
    en = en.replace('เริ่มเล่นเกม Picross', 'Play Picross Nonogram')
    en = en.replace('เริ่มเล่นเกม Code Path', 'Play Code Path')
    en = en.replace('เริ่มเล่นเกมถอดรหัสฐานสอง', 'Play Binary Decoder')
    en = en.replace('เริ่มเล่นเกมวงจรตรรกะ', 'Play Logic Gate Engine')
    en = en.replace('เริ่มเขียนโค้ดบังคับรถ', 'Program Cyber Rover')
    en = en.replace('เริ่มถอดรหัสพิกเซล', 'Play Pixel Decoder')
    en = en.replace('เริ่มระบายสีพิกเซล', 'Open Pixel Art Studio')

    with open('category-logic-en.html', 'w', encoding='utf-8') as f:
        f.write(en)
    print("Created category-logic-en.html successfully!")

process_science()
process_logic()
