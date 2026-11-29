import re

def create_tools_en():
    with open('category-tools.html', 'r', encoding='utf-8') as f:
        html = f.read()

    # Meta & Head
    html = html.replace('<html lang="th"', '<html lang="en"')
    html = html.replace(
        '<title>เครื่องมือช่วยสอน (Teaching Tools & Classroom Utilities) - ดร.อภิสิทธิ์ ธงไชย</title>',
        '<title>Teaching Tools & Classroom Utilities - Dr. Apisit Tongchai</title>'
    )
    html = html.replace(
        'รวมเว็บแอปพลิเคชัน เครื่องมือช่วยจัดการชั้นเรียน สุ่มกลุ่ม จับเวลา ระบบแผนที่ และเครื่องมือสำรวจข้อมูลเชิงพื้นที่สำหรับการจัดการเรียนรู้',
        'Web applications, classroom management utilities, team randomizers, activity timers, word search builders, and PDF suites designed for active learning.'
    )
    html = html.replace('ดร.อภิสิทธิ์ ธงไชย', 'Dr. Apisit Tongchai')
    html = html.replace('https://apisit-man.github.io/category-tools.html', 'https://apisit-man.github.io/category-tools-en.html')
    html = html.replace('🛠️ เครื่องมือช่วยสอน', '🛠️ Teaching Tools')

    # Navigation & Header
    html = html.replace('href="index.html"', 'href="index-en.html"')
    html = html.replace('<span>กลับหน้าแรก</span>', '<span>Home</span>')
    html = html.replace('<span>หน้าแรก</span>', '<span>Home</span>')
    html = html.replace('คลังสื่อทั้งหมด', 'All Resources')
    html = html.replace('คลังสื่อการสอน', 'Learning Resources')
    html = html.replace('แผนผังเว็บ', 'Sitemap')
    html = html.replace('เครื่องมือช่วยสอน', 'Teaching Tools')

    # Language Switcher
    lang_btn = '''                <!-- Language Switcher -->
                <a href="category-tools.html" class="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex items-center gap-1" title="เปลี่ยนเป็นภาษาไทย (Switch to Thai)">
                    <span>🇹🇭</span>
                    <span class="hidden sm:inline">TH</span>
                </a>
'''
    html = html.replace('<!-- Theme Toggle Button -->', lang_btn + '                <!-- Theme Toggle Button -->')

    # Hero Banner
    html = html.replace('<span>หมวดหมู่ผลงาน</span>', '<span>Category Showcase</span>')
    html = html.replace('<span class="px-1.5 py-0.2 rounded-md bg-brand-200/60 dark:bg-brand-800/60 text-[10px]">8 รายการ</span>',
                        '<span class="px-1.5 py-0.2 rounded-md bg-brand-200/60 dark:bg-brand-800/60 text-[10px]">8 Tools</span>')
    html = html.replace('รวมเว็บแอปพลิเคชันและเครื่องมือช่วยจัดการชั้นเรียน สร้างใบงานค้นหาคำศัพท์ (Word Search) จัดการไฟล์ PDF สุ่มกลุ่ม จับเวลากิจกรรม สร้างคิวอาร์โค้ด และระบบควิซตอบคำถามสำหรับการจัดการเรียนรู้เชิงรุก',
                        'Curated web applications and classroom management utilities: Word Search puzzle worksheet generator, 10-in-1 private browser PDF Studio, team presentation randomizer, activity timers, QR code generator, and live interactive quiz polling for active learning.')
    html = html.replace('ค้นหาเฉพาะในหมวดนี้:', 'Search in this category:')
    html = html.replace('placeholder="🔍 พิมพ์คำค้นหา..."', 'placeholder="🔍 Search tools (e.g., word search, pdf, timer)..."')
    html = html.replace('แสดงผล 9 จาก 8 รายการ', 'Showing 8 of 8 tools')

    # Category Chips
    old_chips = '''            <span class="text-slate-400 dark:text-slate-500 whitespace-nowrap">หมวดหมู่อื่นๆ:</span>
            <span class="px-3 py-1.5 rounded-xl bg-brand-500 text-white font-bold">🛠️ เครื่องมือช่วยสอน (ปัจจุบัน)</span>
            <a href="category-games.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🎮 เกม 3D & สันทนาการ (3)</a>
            <a href="category-gis.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🌍 ภูมิสารสนเทศฯ (2)</a>
            <a href="category-science.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">⚛️ แบบจำลองวิทย์ (12)</a>
            <a href="category-logic.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🧩 ตรรกะ & โค้ดดิ้ง (17)</a>
            <a href="category-ai.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🤖 AI เพื่อการศึกษา (4)</a>'''

    new_chips = '''            <span class="text-slate-400 dark:text-slate-500 whitespace-nowrap">Other Categories:</span>
            <span class="px-3 py-1.5 rounded-xl bg-brand-500 text-white font-bold">🛠️ Teaching Tools (Current)</span>
            <a href="category-games-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🎮 3D Games (7)</a>
            <a href="category-gis-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🌍 GIS & Environment (2)</a>
            <a href="category-science-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">⚛️ Science Models (15)</a>
            <a href="category-logic-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🧩 Logic & Coding (16)</a>
            <a href="category-ai-en.html" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap">🤖 AI in Education (2)</a>'''

    html = html.replace(old_chips, new_chips)

    # Card 1: Word Search
    html = html.replace('สร้างเกมค้นหาคำศัพท์ (Word Search)', 'Word Search Generator (Thai & English)')
    html = html.replace('สร้างใบงานและเกมตารางค้นหาคำศัพท์ภาษาไทยและภาษาอังกฤษ จัดกลุ่มพยัญชนะ สระ และวรรณยุกต์ไทยอัตโนมัติ พิมพ์ใบงานพร้อมแผ่นเฉลยขนาด A4 หรือเปิดเล่นแบบโต้ตอบบนหน้าจอได้ทันที',
                        'Generate printable classroom worksheets and interactive word search puzzles in Thai and English. Automatically clusters Thai consonants, vowels, and tone marks. Print A4 worksheets with answer keys or play interactively on digital whiteboards.')
    html = html.replace('รองรับภาษาไทย-อังกฤษ', 'Bilingual TH-EN')
    html = html.replace('🖨️ พิมพ์ใบงาน A4 + เฉลย', '🖨️ A4 Worksheet + Answer Key')
    html = html.replace('🎮 กระดานโต้ตอบ', '🎮 Interactive Grid')
    html = html.replace('🔤 สร้างตารางคำศัพท์', '🔤 Generate Word Search Grid')

    # Card 2: PDF Studio
    html = html.replace('PDF Studio: จัดการไฟล์ PDF ครบวงจร', 'PDF Studio: All-in-One PDF Suite')
    html = html.replace('ชุดเครื่องมือจัดการไฟล์ PDF 10 ฟีเจอร์ในที่เดียว: รวมไฟล์ แยกหน้า จัดเรียง/หมุนหน้า แก้ไขข้อความ เซ็นชื่อ ประทับลายน้ำ/เลขหน้า แปลง Word/ภาพเป็น PDF และบีบอัดขนาดไฟล์ ทำงานในเบราว์เซอร์ 100% ไม่อัปโหลดไฟล์',
                        'Comprehensive 10-in-1 browser PDF toolkit: merge files, split pages, reorder/rotate pages, edit text, sign documents, add watermarks/page numbers, convert Word/images to PDF, and compress file size. 100% client-side with zero server uploads.')
    html = html.replace('10 เครื่องมือ PDF', '10 PDF Utilities')
    html = html.replace('🔒 ปลอดภัย 100%', '🔒 100% Private & Secure')
    html = html.replace('📄 เปิดใช้งาน PDF Studio', '📄 Launch PDF Studio')

    # Card 3: Interactive Quiz
    html = html.replace('ระบบ Interactive Quiz (อย่างง่าย)', 'Interactive Quiz Host (Simple Mode)')
    html = html.replace('ระบบตอบคำถามสดในห้องเรียนและงานอบรม วิทยากรฉาย QR Code ปล่อยคำถามทีละข้อ นำเข้าโจทย์ผ่านไฟล์ CSV ผู้เข้าร่วมสแกนเล่นผ่านมือถือได้ทันที พร้อมสรุปผล Top 3 แบบ Real-time',
                        'Live classroom polling and workshop assessment platform. Hosts display a large QR code and release questions one by one. Import quiz data via CSV. Participants scan and join instantly on mobile with real-time Top 3 leaderboards.')
    html = html.replace('ตอบคำถามสด', 'Live Polling')
    html = html.replace('สแกน QR เล่นได้ทันที', 'Instant QR Code Join')
    html = html.replace('นำเข้า CSV', 'CSV Import')
    html = html.replace('🔑 เข้าสู่ระบบ Admin', '🔑 Open Quiz Host Portal')

    # Card 4: Team Spotlight
    html = html.replace('สุ่มทีมนำเสนอหน้าชั้น (Team Spotlight)', 'Team Spotlight (Presentation Randomizer)')
    html = html.replace('เครื่องมือสุ่มลำดับทีมนำเสนอแบบไม่ซ้ำ เปลี่ยนช่วงประกาศผลให้เหมือนเวทีจริง พร้อมแอนิเมชัน เสียงลุ้น และประวัติลำดับครบทุกทีม',
                        'Classroom randomizer tool for student team presentations. Transforms order selection into an engaging stage show with suspenseful animations, procedural sound effects, and full team history tracking.')
    html = html.replace('เครื่องมือช่วยสอน', 'Teaching Tools')
    html = html.replace('✨ เปิดเวทีสุ่มทีม', '✨ Launch Team Spotlight')

    # Card 5: Activity Timer
    html = html.replace('จับเวลากิจกรรมห้องเรียน (Activity Timer)', 'Classroom Activity Timer')
    html = html.replace('นาฬิกาจับเวลาและนับถอยหลังช่วยบริหารชั้นเรียน รองรับระบบตั้งการนับถอยหลังทั่วไป จับเวลาการทำกิจกรรมเดี่ยว หรือการทำงานกลุ่มแบบสลับรอบ (Interval)',
                        'Classroom countdown clock and activity timer designed for teachers. Supports standard countdowns, individual task timing, and interval rotations for active learning and group rotations.')
    html = html.replace('⏱️ เปิดใช้งาน', '⏱️ Launch Activity Timer')

    # Card 6: Innovation Mixer
    html = html.replace('สุ่มโจทย์ไอเดียนวัตกรรม (Innovation Mixer)', 'Innovation Mixer (Creative Challenge)')
    html = html.replace('มินิเกมนำเข้าสู่บทเรียนแบบสุ่มโจทย์ความท้าทาย เพื่อระดมไอเดียออกแบบนวัตกรรม โดยการผสานสิ่งของ ความสามารถพิเศษ และกลุ่มเป้าหมายผู้ใช้งาน',
                        'Classroom warm-up mini-game generating random innovation challenges. Prompts students to brainstorm inventive solutions by fusing everyday objects, unique superpowers, and target user personas.')
    html = html.replace('มินิเกมการเรียนรู้', 'Learning Mini-Games')
    html = html.replace('🎲 เริ่มเล่นเกม', '🎲 Launch Innovation Mixer')

    # Card 7: QR Code Generator
    html = html.replace('สร้างคิวอาร์โค้ดฟรี (QR Code Generator)', 'Free QR Code Generator')
    html = html.replace('เครื่องมือสร้างคิวอาร์โค้ดฟรี ทำงานบนเบราว์เซอร์ ไม่ต้องพึ่งพาเซิร์ฟเวอร์ ปลอดภัยและไม่มีวันหมดอายุ',
                        'Fast, privacy-friendly QR code generator running entirely inside your web browser. Free of ads, tracking, or expiration dates.')
    html = html.replace('เครื่องมืออรรถประโยชน์', 'Utility Tools')
    html = html.replace('📱 เริ่มสร้าง QR Code', '📱 Create QR Codes')

    # Card 8: Video Downloader
    html = html.replace('เครื่องมือเปิดตัวเลือกดาวน์โหลดวิดีโอ', 'Multi-Platform Media Downloader')
    html = html.replace('ดาวน์โหลดวิดีโอ MP4 และเสียง MP3 จาก X (Twitter), YouTube, Facebook และ Instagram แบบ Hybrid (Direct Client-Side + Self-Hosted Cobalt API) สะอาด ไร้โฆษณา ใช้งานได้บน GitHub Pages',
                        'Download MP4 videos and MP3 audio from X (Twitter), YouTube, Facebook, and Instagram using hybrid direct client-side extraction and self-hosted Cobalt API. Clean, ad-free, and directly hosted on GitHub Pages.')
    html = html.replace('🎬 เปิดใช้งานเครื่องมือ', '🎬 Open Video Downloader')

    # Empty State & Footer
    html = html.replace('ไม่พบผลงานที่ตรงกับคำค้นหา', 'No tools match your search')
    html = html.replace('ลองเปลี่ยนคำค้นหา หรือกดล้างการค้นหาเพื่อดูผลงานทั้งหมด', 'Try a different keyword or clear the search to view all tools.')
    html = html.replace('แสดงผลงานทั้งหมดในหมวดนี้', 'Show All Tools in this Category')
    html = html.replace('นักวิจัยและนักการศึกษา', 'Educator & Researcher')
    html = html.replace('คลังสื่อและนวัตกรรมการเรียนรู้เชิงปฏิสัมพันธ์ (Interactive Learning Innovations)',
                        'Classroom Interactive Tools & Educational Innovations')
    html = html.replace('เกี่ยวกับฉัน', 'About Me')
    html = html.replace('`แสดงผล ${visible} จาก ${totalItems} รายการ`', '`Showing ${visible} of ${totalItems} tools`')

    with open('category-tools-en.html', 'w', encoding='utf-8') as f:
        f.write(html)
    print("Created category-tools-en.html successfully!")

create_tools_en()
