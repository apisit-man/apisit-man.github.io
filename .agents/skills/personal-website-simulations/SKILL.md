---
name: personal-website-simulations
description: |
  Standard design system, visual identity, layout architecture, and physics visualization guidelines for
  Dr. Apisit Tongchai's personal website and portfolio (apisit-man.github.io).
  Activate this skill whenever:
  - Creating, developing, refining, or designing new web applications, interactive simulations, STEM tools, or 2D/3D games for the user's personal website.
  - The user asks to "match with my personal web/site/portfolio", "add to my personal website", or mentions apisit-man.github.io.
  - Converting physics/math/STEM equations into interactive web tools (2D Canvas, WebGL, Three.js).
  - Designing visualizations that must be fully responsive, adaptable, or fit across any device (desktop, tablet, mobile/phone) with visual-first hierarchy.
---

# Personal Website Simulation & Web App Skill (apisit-man.github.io)

คู่มือและมาตรฐานการออกแบบ สร้าง และปรับแต่งเว็บแอปพลิเคชัน สื่อการเรียนรู้จำลองเชิงโต้ตอบ (Interactive Simulations) และเกม 3D สำหรับ **เว็บไซต์ส่วนตัวและพอร์ตโฟลิโอ ดร.อภิสิทธิ์ ธงไชย (apisit-man.github.io)**

---

## 1. กฎเหล็กด้านอัตลักษณ์และความเป็นอิสระ (Strict Personal Branding)

> [!IMPORTANT]
> **การปฏิบัติตาม `.geminirules` อย่างเคร่งครัด 100%:**
> 1. เว็บไซต์นี้เป็น **พอร์ตโฟลิโอและห้องทดลองวิจัยอิสระส่วนตัว** ของ **ดร.อภิสิทธิ์ ธงไชย (Dr. Apisit Tongchai)**
> 2. **ห้ามใส่ตราสัญลักษณ์ ข้อความ หรือแอบอ้าง** ว่าเป็นผลงานหรือสื่อทางการขององค์กร/สถาบันใดๆ เช่น "สสวท.", "IPST" หรือหน่วยงานต้นสังกัด
> 3. ตำแหน่งทางการที่ใช้ระบุตัวตน: `"ดร.อภิสิทธิ์ ธงไชย"`, `"นักวิจัยและนักการศึกษา"`, หรือ `"Independent Educator & Researcher"`

---

## 2. ระบบดีไซน์และจานสี (Design System & Color Palette)

ใช้ **Tailwind CSS** (CDN หรือ Build) เป็นมาตรฐานหลัก:

| องค์ประกอบ | ข้อมูลจำเพาะ (Specifications) | คลาส Tailwind / รหัสสี |
|---|---|---|
| **Primary Brand Gradient** | ม่วงครามแบรนด์ถึงคราม | `bg-gradient-to-r from-brand-600 to-indigo-600` (`#7c3aed` ถึง `#4f46e5`) |
| **Brand Colors** | Palette ม่วง (Violet) | `brand-50` (`#f5f3ff`) ถึง `brand-900` (`#4c1d95`), ค่าหลัก `brand-600` (`#7c3aed`) |
| **Light Background** | ขาวนวลสบายตา | `bg-[#fafafa]` หรือ `bg-slate-50` |
| **Dark Background** | มิดไนท์เนวี่เข้ม | `dark:bg-slate-950` (`#020617` หรือ `#050914`) |
| **Cards & Surfaces** | Frosted Glass / ขาวมน | Light: `bg-white/80 border-slate-200/80 shadow-sm`, Dark: `bg-slate-900/80 border-slate-800/80` |
| **Text Primary** | คมชัด สบายตา | Light: `text-slate-900`, Dark: `text-white` หรือ `text-slate-200` |
| **Text Muted** | รายละเอียด / คำอธิบาย | `text-slate-500 dark:text-slate-400` |

### ระบบตัวอักษร (Typography)
- **ภาษาไทย (Thai Text):** ฟอนต์ **`Prompt`** (สะอาด ทันสมัย อ่านง่ายบนทุกหน้าจอ)
- **ภาษาอังกฤษ (Latin Text):** ฟอนต์ **`Plus Jakarta Sans`**
- **ตัวเลข สูตร และค่าตัวแปร (Monospace):** ฟอนต์ **`JetBrains Mono`**

```html
<!-- Google Fonts Standard Import -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Prompt:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```

### ระบบสลับธีม (Theme Toggle System)
ทุกหน้าต้องรองรับการจำค่าผ่าน `localStorage.getItem('theme')` และตรวจสอบ `prefers-color-scheme`:
```javascript
function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  if (typeof update3DTheme === 'function') update3DTheme(isDark);
}
```

---

## 3. สถาปัตยกรรมเลย์เอาต์ (Layout & UX Rules)

> [!CAUTION]
> **กฎเหล็ก "No Nested Scrollbars":**
> - **ห้ามใช้ Scrollbar ซ้อนด้านในเด็ดขาด** (เช่น การล็อกความสูงของ Sidebar ด้านซ้ายจนมีแถบเลื่อนแยก)
> - จัดโครงสร้างให้การ์ดควบคุม ตัวแปร ($d, f, \Delta\phi, A$) และผลการคำนวณ **มองเห็นครบในระดับสายตา**
> - ทั้งหน้าเว็บต้องมีเพียง **Scrollbar หลักของหน้าต่างเบราว์เซอร์ทางขวาสุดเพียงแถบเดียว** (Single Window Scroll)

### โครงสร้างหน้าเว็บและแถบนำทางมาตรฐาน (Standard Wireframe & Navigation Rules)

> [!CAUTION]
> **กฎเหล็กด้านแถบนำทางและตำแหน่งดาวน์โหลด CV (Strict Navbar & CV Placement Rule):**
> 1. **ห้ามใส่ปุ่มหรือลิงก์ "ดาวน์โหลด CV" (Download CV) บนแถบนำทาง (Header / Navbar) เด็ดขาด:**
>    - ทั้งบน Desktop Header และ Mobile Drawer Menu ในทุกหน้าของเว็บไซต์ (รวมถึง `index.html`, `about.html`, บทความใน `articles/`, เครื่องมือใน `applications/`, และแบบจำลองใน `projects/`)
> 2. **ตำแหน่งที่ถูกต้องของลิงก์ดาวน์โหลด CV:**
>    - ลิงก์ดาวน์โหลด CV อนุญาตให้จัดวางได้ **เฉพาะในหน้าประวัติส่วนตัว (Biography / `about.html`)** เท่านั้น โดยวางเป็นลิงก์ละเอียดอ่อน (Subtle Link) ในส่วนการ์ดติดต่อ/ประวัติส่วนตัวท้ายหน้า ตามการปรับปรุงโครงสร้างล่าสุด (Commit `1220e3a: refactor(ui): streamline CV download placement and hero CTA buttons`)
> 3. **โครงสร้างแถบนำทางมาตรฐาน (Standard Desktop Navbar Links):**
>    - `หน้าแรก` (href="index.html" หรือ "../index.html")
>    - `เกี่ยวกับฉัน` (href="about.html" หรือ "../about.html") — ลิงก์ตรงไปยังหน้าประวัติส่วนตัว (Biography) เสมอ
>    - `คลังสื่อการสอน / สื่อและนวัตกรรม`
>    - `บทความและงานวิจัย` (หรือ `บทความและแหล่งเรียนรู้`)
>    - `ติดต่อ` (href="about.html#contact" หรือ "../about.html#contact") — ลิงก์ตรงไปยังการ์ดช่องทางการติดต่อในหน้าประวัติส่วนตัวเสมอ
>    - ตัวแบ่งแนวตั้ง (Divider `h-5`)
>    - ปุ่มสลับธีม (Sun/Moon icon)
>    - ปุ่มสลับภาษา (EN)
>    *(หมายเหตุ: ต้องไม่มีปุ่มหรือเมนู ดาวน์โหลด CV)*
> 4. **การจัดวางส่วนติดต่อและแบบฟอร์ม (Strict Contact Section & GAS Form Placement Rule):**
>    - **ไม่มีส่วนข้อมูลติดต่อบนหน้าแรก (`index.html` / `index-en.html`)** เพื่อรักษาความกระชับและมุ่งเน้นที่ผลงานสื่อ นวัตกรรม และบทความวิจัย
>    - เมนูนำทาง 'ติดต่อ' ในทุกหน้า ให้ลิงก์ตรงไปยังการ์ดติดต่อในหน้าประวัติส่วนตัว (`about.html#contact` หรือ `../about.html#contact`) เพื่อให้ผู้ใช้ติดต่อประสานงานได้จากจุดเดียวที่มีประวัติย่อ (CV) อย่างเป็นระเบียบ
>    - **แบบฟอร์มกรอกข้อมูลติดต่อ (`#contactForm`) เชื่อมต่อ Google Apps Script:** ให้แสดงผลอยู่ด้านล่างภายในการ์ด `#contact` **เฉพาะในหน้า `about.html` เท่านั้น** (ห้ามลบฟอร์มออกจาก `about.html` และห้ามนำไปแสดงในหน้าอื่น) โดยเชื่อมต่อกับ Google Apps Script Web App ใน Google Drive เพื่อบันทึกข้อมูลลง Google Sheets และแจ้งเตือนทางอีเมล
>    - **ไม่ใส่ส่วนคำถามที่พบบ่อย (FAQ Section) บนหน้า `about.html`:** เพื่อรักษาความเรียบง่าย กระชับ และไม่ให้เนื้อหาดูรกหรือซ้ำซ้อนกับประวัติส่วนตัวด้านบน
>    - **หน้าจอต้อนรับก่อนเข้าเกม/แบบจำลอง (Compact & Zero-Scroll Welcome Modal Rule):** หน้าต่างเริ่มต้น (`#welcome-modal`) ของทุกเกมหรือซิมมูเลชัน ต้องออกแบบให้ **กระชับ อ่านง่ายใน 3 บรรทัดสั้นๆ (เป้าหมาย, กติกาสำคัญ, ปุ่มบังคับ)** ห้ามใส่ข้อความยาวจนเกิด Scrollbar ด้านใน และปุ่มกดเริ่มเกม (`🚀 เริ่มภารกิจทันที`) ต้องแสดงอยู่ในระดับสายตาพร้อมคลิกได้ทันทีโดยไม่ตกขอบหน้าจอ
> 5. **โครงสร้างส่วนล่างของหน้าแรก (Clean Homepage Bottom Rule):**
>    - **ไม่มีบล็อกการ์ดทีเซอร์งานวิจัย/บทความ (Research & Articles Teaser Card) ท้ายหน้าแรก**
>    - ผู้ใช้สามารถเข้าถึงผลงานวิชาการได้โดยตรงจากแถบนำทางด้านบน (`research.html#articles` และ `research.html#research`) การตัดบล็อกนี้ออกทำให้หน้าแรกกระชับ สะอาดตา และเน้นพื้นที่ให้กับสื่อนวัตกรรมเชิงโต้ตอบอย่างเต็มที่

1. **Sticky Header & Unified 2-Step Breadcrumb Pill (Humble & Clean Header Rule):** 
   - ใช้รูปแบบ **2-Step Breadcrumb Pill** เดียวกันทุกหน้าแอปพลิเคชัน/เกม เรียงจาก **ใหญ่ → ย่อย**: `🏠 หน้าแรก / {ไอคอน + ชื่อหมวดหมู่}` (`../../index.html` → `../../category-*.html`) และเวอร์ชันภาษาอังกฤษ `🏠 Home / {Icon + Category}` (`../../index-en.html` → `../../category-*-en.html`)
   - ไม่ต้องใส่ขั้นที่ 3 (ชื่อแอป) ใน Breadcrumb เพื่อไม่ให้ยาวเกินบนมือถือและซ้ำกับหัวข้อใน Hero
   - หมวดหมู่มาตรฐานทั้ง 6 หมวด: `🛠️ เครื่องมือช่วยสอน` (`category-tools`), `🔬 แบบจำลองวิทย์` (`category-science`), `🎮 เกมการศึกษา` (`category-games`), `🗺️ แผนที่และภูมิศาสตร์` (`category-gis`), `🤖 AI และข้อมูล` (`category-ai`), `🧩 ตรรกะและโค้ดดิง` (`category-logic`)
   - **ห้ามใส่ชื่อผู้จัดทำหรือตำแหน่ง (`ดร.อภิสิทธิ์ ธงไชย · นักวิจัยและนักการศึกษา`) ในส่วนหัว (Header / Topbar) ของแอปพลิเคชันหรือเกมเด็ดขาด** เพื่อไม่ให้ดูโอ้อวดหรือรกสายตา (ให้แสดงเครดิตผู้จัดทำเฉพาะในส่วนท้ายหน้า `Footer` และ `<meta>` / Schema.org เท่านั้น)
   - ปุ่มสลับโหมดมุมมอง (เช่น 2D / 3D) และปุ่มสลับธีม Dark/Light (Sun/Moon icon) / ภาษา (`TH/EN`) วางด้านขวาของ Header
2. **Breadcrumb & Hero Section:** 
   - เส้นทางนำทาง `หน้าแรก / แบบจำลองวิทย์ / [ชื่อแอป]`
   - หัวข้อและป้ายกำกับเทคโนโลยี (เช่น `⚡ สมการคลื่น PDE 2D`)
3. **Main Content Grid (Responsive Visual-First Hierarchy):**
   - **บนมือถือ/แท็บเล็ต (Mobile & Tablet):** สลับให้ **จอจำลองภาพคลื่น (Canvas/3D Viewport) ขึ้นมาแสดงเป็นอันดับแรก (`order-1 lg:order-2`)** เพื่อให้ผู้ใช้เห็นการทดลองทันทีที่เปิดหน้าเว็บ และให้กล่องควบคุม/สไลเดอร์อยู่ด้านล่าง (`order-2 lg:order-1`)
   - **บนคอมพิวเตอร์ (Desktop):** จัดเป็น 2 คอลัมน์คู่ขนาน (แผงควบคุม 5 ส่วนด้านซ้าย : จอจำลอง 7 ส่วนด้านขวา)
   - ป้ายสัญลักษณ์ลอยตัว (Floating Legend) ให้ซ่อนหรือย่อบนจอมือถือ (`hidden sm:block`) เพื่อไม่ให้บดบังผืนน้ำ
4. **Footer:** ข้อมูลผู้จัดทำ ลิขสิทธิ์ และลิงก์ Social Icons ครบถ้วน

### 3.1 การจัดเลย์เอาต์เกมแนวตั้งและการ์ดภาพ (Desktop Viewport-Fitting for Vertical / Card-Based Games)

> [!IMPORTANT]
> **กฎเหล็ก "Desktop Viewport-Fitting" สำหรับเกมแนวตั้งและการ์ดภาพ (เช่น เกมจับผิดภาพ / Spot The Difference / Flashcards):**
> 1. **ป้องกันปัญหาการเลื่อนจอขึ้นลง (Zero Vertical Scroll on Desktop):**
>    - เมื่อเล่นบนหน้าจอคอมพิวเตอร์เดสก์ท็อปหรือโน้ตบุ๊ก (`@media (min-width: 880px)`) ทั้งตัวภาพเกมและแผงควบคุมต้องแสดงผลพอดีในหน้าจอเดียว (`height: 100vh`) เสมอ โดยผู้เล่นไม่ต้องเลื่อนลูกกลิ้งเมาส์ขึ้นลง
>    - โดยเฉพาะเกมจับผิดภาพ ผู้เล่นต้องมองเห็นทั้งภาพบนและภาพล่างพร้อมกันในระดับสายตา การต้องเลื่อนจอขึ้นลงจะทำลายสมาธิและความต่อเนื่องในการสังเกต
> 2. **สถาปัตยกรรมแบบ 2 คอลัมน์ (Split Stage & Dashboard):**
>    - **ฝั่งซ้าย (Stage Card):** กำหนดความสูงของพื้นที่แสดงภาพให้จำกัดตามขนาด Viewport เช่น `max-height: calc(100vh - 84px); aspect-ratio: 720 / 1349;` โดยให้ภาพปรับขนาดตามสัดส่วน (`object-fit: contain;`)
>    - **ฝั่งขวา (Dashboard Sidebar):** รวมข้อมูลระดับด่าน (Level Badge), ชื่อด่าน, สรุปดาวสะสม, กล่องคำใบ้ (Hint Assistant), ตารางเลือกด่านด่วน (Interactive Level Grid 1-10), ปุ่มเปลี่ยนด่าน และปุ่มเกียรติบัตร
> 3. **โหมดสลับมุมมอง (Viewport Fit Toggle):**
>    - จัดเตรียมปุ่ม `🖥️ โหมดพอดีจอ` / `🔍 โหมดขยายภาพ` เพื่อให้ผู้ใช้สามารถเลือกดูภาพขนาดเต็ม (Expanded View) ที่เลื่อนจอได้ หากต้องการส่องดูรายละเอียดเล็กๆ เพิ่มเติม
> 4. **ตำแหน่งส่วนท้ายเว็บและเครดิตผู้จัดทำ (Global Centered Footer Placement Rule):**
>    - **ห้ามใส่ข้อความลิขสิทธิ์/เครดิตผู้จัดทำ (Footer) ไว้ในการ์ดด้านข้าง (Sidebar Panel / Dashboard Card) เด็ดขาด** เพราะจะทำให้แผงควบคุมดูอึดอัด ปุ่มคำสั่งถูกบีบ และขัดแย้งกับแบบแผนของทั้งเว็บไซต์
>    - **ต้องวาง `<footer class="site-footer">` ไว้ด้านนอกแผงควบคุมหลัก (`</main>`) บริเวณตรงกลางล่างสุดของหน้าเพจเสมอ** โดยให้ข้อความจัดกึ่งกลางแนวนอน (`text-align: center; margin: 0 auto;`) คล้ายกับหน้าอื่นๆ ของเว็บไซต์ ดร.อภิสิทธิ์ ทั้งหมด

### 3.2 เมนูบทเรียนและการนำทางแบบหลายแถวคงที่ (Fixed Multi-Row Lesson Navigation vs Horizontal Sliders)

> [!TIP]
> **การออกแบบแถบเลือกบทเรียน/โมดูลแบบเห็นครบในคราวเดียว (Fixed Multi-Row View):**
> 1. **หลีกเลี่ยงการใช้แถบเลื่อนแนวนอนยาว (No Horizontal Slider for Lesson Menus):** สำหรับชุดบทเรียนหรือโมดูลทดลองที่มีหลายรายการ (เช่น 10-16 บทเรียนขึ้นไป) ห้ามล็อกให้เลื่อนแนวนอนยาว (`overflow-x-auto`) เพราะทำให้ผู้ใช้ต้องคอยเลื่อนจอเพื่อหาบทเรียนที่หลุดไปอยู่นอกสายตา
> 2. **จัดเลย์เอาต์เป็น 2 หรือ 3 แถวคงที่ (Fixed 2-3 Rows / Flex-Wrap):** ใช้ `flex flex-wrap items-center gap-1.5 sm:gap-2` เพื่อให้บทเรียนทั้งหมดจัดเรียงเป็น 2 หรือ 3 แถว มองเห็นครบทุกหัวข้อในสายตาทันทีและคลิกเลือกได้ทันใจโดยไม่ต้องเลื่อนจอ
> 3. **ขนาดปุ่มที่กระชับและสบายตา:** ใช้ `text-[11px] sm:text-xs font-semibold` พร้อม Padding `px-2.5 py-1 sm:px-3 sm:py-1 rounded-full` เพื่อให้อ่านชื่อหัวข้อภาษาไทยและอังกฤษได้ครบถ้วนโดยไม่ถูกตัดทอน (Zero Truncation)

### 3.2 มาตรฐานปุ่มนำทางและไอคอนสำหรับเกมและแอปพลิเคชัน (Game Topbar & Navigation Standards)

ทุกเกมและการจำลองเชิงโต้ตอบในโฟลเดอร์ `projects/` และ `learning games/` ต้องปฏิบัติตามมาตรฐานปุ่มบนแถบนำทางดังนี้:

1. **ปุ่มย้อนกลับหน้าหลัก (Home Navigation Link):**
   - ต้องใช้ข้อความระบุการกระทำชัดเจนว่า **"กลับหน้าหลัก"** หรือ **"หน้าหลัก"** (ห้ามใส่ชื่อผู้จัดทำ "ดร.อภิสิทธิ์ ธงไชย" ในปุ่มนำทางเพื่อป้องกันผู้ใช้สับสนว่าเป็นป้ายชื่อ)
   - ใช้ไอคอนบ้าน (SVG Home Icon คมชัด หรือ `🏠`) พร้อมกำหนดแอตทริบิวต์ `title="กลับหน้าหลัก"` และลิงก์ไปยัง `../../index.html` (หรือสัมพัทธ์ตามระดับโฟลเดอร์)
   - ตัวอย่างมาตรฐาน:
     ```html
     <a href="../../index.html" class="nav-link" title="กลับหน้าหลัก">
       <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle;"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
       <span>กลับหน้าหลัก</span>
     </a>
     ```

2. **ปุ่มขยายเต็มจอ (Fullscreen Toggle Button):**
   - **ห้ามใช้อีโมจิที่ไม่สื่อความหมาย เช่น `📺` (TV)**
   - ต้องใช้สัญลักษณ์สากล 4 มุม (Universal 4-Corner Expand SVG หรือ `⛶`)
   - รองรับ **Dynamic State Toggle** เพื่อสลับไอคอนระหว่างขยาย (Maximize) และยุบจอ (Exit Fullscreen / Minimize) เมื่อผู้ใช้เข้าสู่โหมดเต็มจอ
   - ตัวอย่างมาตรฐาน:
     ```html
     <button class="tool-btn" id="btn-fullscreen" onclick="toggleFullScreen()" title="เต็มหน้าจอ (Fullscreen)">
       <svg id="fullscreen-enter-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle;"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
       <svg id="fullscreen-exit-icon" style="display:none;" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle;"><polyline points="4 14 10 14 10 20"></polyline><polyline points="20 10 14 10 14 4"></polyline><line x1="14" y1="10" x2="21" y2="3"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
     </button>
     ```

---

## 4. มาตรฐานการจำลอง 3D ด้วย Three.js (High-Visibility 3D)

เพื่อป้องกันปัญหาผืนน้ำ/วัตถุ 3D กลืนเป็นสีเดียวจนมองไม่เห็นความสูงต่ำ:

1. **เปิดใช้งาน Dynamic Vertex Colors:**
   - อย่าใช้วัสดุสีทึบเรียบ ให้ใช้ `vertexColors: true` บน `MeshStandardMaterial`
   - คำนวณสี RGB ลงใน `geometry.attributes.color` ตามระดับความสูง $u$:
     - **สันคลื่น (Crest / $+u$):** ฟ้าสว่าง/Cyan (`#22d3ee`) เรืองแสง
     - **ท้องคลื่น (Trough / $-u$):** แดงกุหลาบ/Crimson (`#f43f5e`)
     - **แนวบัพ/ผิวนิ่ง (Node / $u \approx 0$):** สีเข้ม Slate Neutral (`#1e293b`)
2. **ระบบควบคุมความชัน (Elevation Gain):**
   - มีตัวคูณปรับความสูงของยอดคลื่นใน 3D เสมอ (เช่น ค่าเริ่มต้น $3.5\times$ ถึง $5\times$)
3. **ระบบแสงและแกนสายตาอ้างอิง:**
   - วาง `GridHelper` ด้านล่างเพื่อเป็นแกนสายตาวัดความสูง-ต่ำ
   - วางไฟแบบ Directional Lights สองทิศทาง (Key Light สีขาว + Rim Light สีฟ้า/ส้ม) เพื่อเน้นเงามิติ

---

## 5. มาตรฐานการเรนเดอร์สมการคณิตศาสตร์และสูตรฟิสิกส์ (KaTeX Math Rendering Standard)

> [!IMPORTANT]
> **การแสดงผลสูตรคณิตศาสตร์และฟิสิกส์ในเว็บแอป:**
> - **ห้ามปล่อยให้โค้ดสูตรหลุดเป็น Raw LaTeX** เช่น `$\lambda$` หรือ `$\frac{\partial^2 u}{\partial t^2}$`
> - ให้ติดตั้ง **KaTeX (CDN)** พร้อม extension `auto-render` เสมอ เพราะโหลดเร็วกว่า MathJax 10 เท่า และไม่เกิดปัญหากะพริบ
> - ในแอปพลิเคชันที่มีการอัปเดตตัวเลข/สัญลักษณ์แบบ Real-time (เช่น การเลื่อน Slider) ต้องมีคำสั่ง Re-render กำกับเสมอ

### โค้ดติดตั้งในส่วน `<head>`:
```html
<!-- KaTeX for High-Performance LaTeX Math Rendering -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body, {delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}]});"></script>
```

### การตั้งค่าการเรนเดอร์แบบไดนามิกใน JavaScript:
```javascript
// เรียกซ้ำเมื่อมีการอัปเดตตัวแปรสด
if (window.renderMathInElement) {
  renderMathInElement(document.body, {
    delimiters: [
      {left: '$$', right: '$$', display: true},
      {left: '$', right: '$', display: false}
    ],
    throwOnError: false
  });
}
```

---

## 6. ส่วนท้ายเว็บและลิขสิทธิ์ (Official Footer Template)

ใช้โค้ด Footer นี้ที่ส่วนล่างสุดของทุกแอปพลิเคชันเสมอ:

```html
<footer class="bg-slate-100 dark:bg-slate-950 border-t border-slate-200/60 dark:border-slate-800/60 text-slate-500 dark:text-slate-400 text-center py-8 px-4 transition-colors space-y-2 mt-8">
  <div class="flex items-center justify-center gap-3 mb-2">
    <a aria-label="LinkedIn" class="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:text-brand-600 dark:hover:text-brand-400 transition-colors" href="https://www.linkedin.com/in/apisit-tongchai-6a5333100/" target="_blank">
      <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.64 1.64 0 0 0-1.64 1.64c0 .91.73 1.64 1.64 1.64 1 0 1.64-.73 1.64-1.64 0-.91-.64-1.64-1.64-1.64Z"></path></svg>
    </a>
    <a aria-label="Facebook" class="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:text-brand-600 dark:hover:text-brand-400 transition-colors" href="https://web.facebook.com/apisit.tongchai" target="_blank">
      <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z"></path></svg>
    </a>
    <a aria-label="YouTube" class="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:text-brand-600 dark:hover:text-brand-400 transition-colors" href="https://www.youtube.com/@lifelucky" target="_blank">
      <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="m10 15 5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73Z"></path></svg>
    </a>
    <a aria-label="GitHub" class="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:text-brand-600 dark:hover:text-brand-400 transition-colors" href="https://github.com/apisit-man" target="_blank">
      <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"></path></svg>
    </a>
  </div>
  <p class="text-xs font-semibold text-slate-700 dark:text-slate-300">
    พัฒนาและเผยแพร่โดย ดร.อภิสิทธิ์ ธงไชย (Dr. Apisit Tongchai) · นักวิจัยและนักการศึกษา
  </p>
  <p class="text-[11px] text-slate-500 dark:text-slate-400">
    © 2026 อภิสิทธิ์ ธงไชย. สงวนลิขสิทธิ์ทั้งหมด (All Rights Reserved) · เว็บไซต์พอร์ตโฟลิโอส่วนตัว 
    <a href="https://apisit-man.github.io" class="hover:text-brand-600 dark:hover:text-brand-400 font-medium">apisit-man.github.io</a>
  </p>
  <p class="text-[10px] text-slate-400 dark:text-slate-500 pt-1">
    ขับเคลื่อนการเรียนรู้ด้วยวิทยาศาสตร์ เทคโนโลยีสะเต็ม (STEM) และปัญญาประดิษฐ์เพื่อการศึกษา
  </p>
</footer>
```

---

## 7. มาตรฐานการสร้าง QR Code คมชัดสูงและสแกนระยะไกล (Distance-Friendly & Logo-Safe QR Standard)

เมื่อสร้างหรือปรับปรุงระบบสร้าง QR Code ในแอปพลิเคชันของเว็บไซต์ (เช่น `applications/qrcodegenerator/`):

1. **ใช้ไลบรารี `qrcode-generator@1.4.4` แทน `qrcodejs@1.0.0`**:
   - เปิดการรองรับภาษาไทย (UTF-8) เสมอด้วย `qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']`
   - ใช้ `qrcode(0, ecc)` เพื่อให้เลือก QR Version ที่ต่ำที่สุดโดยอัตโนมัติ (ลดความหนาแน่นของตาราง $N \times N$ ให้เม็ดสีมีขนาดใหญ่ที่สุด)
2. **การวาดพิกัดแบบ Pixel-Snapped + ขอบขาวมาตรฐาน 4 โมดูล**:
   - บวกขอบขาว (Quiet Zone) 4 โมดูลรอบด้านเสมอ (`totalModules = n + 8`)
   - คำนวณพิกัดแต่ละโมดูลด้วย `Math.round((c + 4) * unit)` เพื่อป้องกันขอบเบลอ (Sub-pixel Anti-aliasing)
3. **ระบบใส่โลโก้ตรงกลางแบบไม่ทำให้จุดแหว่ง (Center Logo Exclusion & Smart ECC)**:
   - เมื่อไม่มีโลโก้: ใช้ค่าเริ่มต้น ECC ระดับ `M` (หรือ `L`) เพื่อให้เม็ด QR โปร่งและสแกนระยะไกลง่ายที่สุด
   - เมื่อผู้ใช้เพิ่มโลโก้ตรงกลาง: สลับ ECC เป็นระดับ `H (30%)` อัตโนมัติ และคำนวณโซนตรงกลางแบบสมมาตร (`span % 2 === n % 2`) เพื่องดวาดเม็ดสีดำใต้กรอบโลโก้ ป้องกันเม็ดสีแหว่งครึ่งที่ทำให้สแกนไม่ติด
   - **สำหรับเครื่องมือสร้าง QR Code ทั่วไป (`applications/qrcodegenerator/`)**:
     - ช่องกรอกข้อมูลเริ่มต้นให้เป็นค่าว่าง และใช้ข้อความ Placeholder ว่า `"ใส่ลิงก์ URL ข้อความ หรืออื่นๆ ..."`
     - ห้ามแสดงปุ่ม `"ใช้โลโก้ AT"` ในหน้าเครื่องมือสร้าง QR Code ทั่วไป
     - ขณะที่ผู้ใช้ยังไม่ได้พิมพ์ข้อความ ให้แสดง **ภาพจำลองตัวอย่าง QR Code** พร้อมโลโก้จำลองคำว่า **`"LOGO"`** ตรงกลางภาพ (วาดด้วย SVG Data URL) แทนกล่องว่างเปล่า และเมื่อผู้ใช้เริ่มพิมพ์ลิงก์หรือข้อความจริง ให้สร้าง QR Code ของผู้ใช้ทันที (โดยไม่ติดโลโก้จำลอง เว้นแต่ผู้ใช้จะอัปโหลดรูปโลโก้จากเครื่องเอง)
   - **สำหรับแอปเกมและห้องเรียน (`projects/kahoot-classroom/`, `projects/kahoot-clone/`)**: สามารถฝังโลโก้ประจำตัว AT (`assets/images/at-logo.jpg` หรือ `./logo.jpg`) ในกรอบวงกลมสีขาวตรงกลาง QR Code เข้าห้องเรียน พร้อมโมดัลขยายเต็มจอ 1024×1024 px สำหรับโปรเจกเตอร์หน้าห้องเรียน
   - รองรับการส่งออกทั้ง **PNG ความละเอียดสูง (`512px`, `1024px`, `2048px`)** และ **Vector SVG** (ฝังโลโก้ด้วย `<image href="data:..." clip-path="..."/>`)

---

## 8. รูปแบบการจัดแสดงผลงานเด่น (Compact Hero Spotlight Carousel Architecture)

เมื่อสร้างหรือปรับแต่ง Hero Spotlight Showcase บนหน้าแรก (`index.html`, `index-en.html`) หรือหน้ารวมหมวดหมู่:

1. **โครงสร้าง Compact Horizontal Split (~60% ความสูงเดิม, ลดข้อความลง 50%)**:
   - **ฝั่งซ้าย (`space-y-3`)**: คงไว้เฉพาะ **Badge หมวดหมู่หลัก 1 ป้าย** พร้อมจุด Ping เรืองแสง, Title (`text-xl sm:text-2xl md:text-3xl`) + Subtitle Pill, คำอธิบายสั้นกระชับ **1 บรรทัด (`line-clamp-1`)**, และ **ปุ่ม Call to Action หลักเพียง 1 ปุ่ม** (ไม่ใส่ย่อหน้าบรรยายยาว ไม่ใส่ตาราง Feature Tags 4–5 ช่อง และไม่ใส่ปุ่มรองซ้ำซ้อน)
   - **ฝั่งขวา (`max-w-[260px] lg:w-[260px] shrink-0`)**: ภาพตัวอย่างหรือ Blueprint HUD Card ขนาดกะทัดรัดที่สื่อความหมายผ่านภาพได้ทันที และคลิกเข้าสู่แอปพลิเคชันได้โดยตรง
2. **ระบบหมุนเวียนอัตโนมัติ (Auto-Rotate Engine)**:
   - ตั้งรอบหมุนเวียน **5 วินาที (5,000ms)** พร้อมแถบ Progress Bar วิ่งบอกเวลาด้านบน
   - **Pause on Hover & Touch**: หยุดจับเวลาชั่วคราวเมื่อผู้ใช้นำเมาส์ไปชี้หรือแตะสัมผัสบนมือถือ เพื่อให้อ่านข้อมูลได้สะดวก
   - **Mobile Touch Gestures**: รองรับการปัด Swipe ซ้าย-ขวาบนมือถือและแท็บเล็ต
   - **Manual Navigation**: มีปุ่มลูกศร `<` `>`, จุด Indicator Dots พร้อมแอนิเมชันขยายจุดที่เลือก (`w-8`), และตัวนับเลข `N / Total`

---

## 9. การจัดวางและกรองผลงานวิชาการ (Academic Research Layout & Filter Pattern)

เมื่อนำเสนอเอกสารวิจัย บทความวิชาการ หรือผลงานตีพิมพ์ (Publications):

1. **ป้องกัน Asymmetric Layout & Dead Space**:
   - หากมีกลุ่มข้อมูลเพียง 2 หมวด (เช่น บทความนานาชาติ vs บทความในประเทศ) **ห้ามใช้ Grid 3 คอลัมน์ (`md:grid-cols-3`)** เพราะจะเกิดพื้นที่ว่างเปล่าขนาดใหญ่ทางขวา
   - ใช้ **Balanced 2-Column Grid (`grid-cols-1 md:grid-cols-2`)** เสมอ เพื่อให้การ์ดมีความกว้างเหมาะสมและอ่านชื่อบทความยาวได้สบายตา
2. **Segmented Control Filter Tabs**:
   - ใช้แท็บกรองสไตล์ Segmented Control ด้านบน: `[ทั้งหมด | บทความนานาชาติ | บทความในประเทศ]`
   - มี Badge ตัวเลขนับจำนวนแบบ Dynamic และเปลี่ยนสถานะ Active ด้วย CSS Transition
3. **Year Badges & Semantic Tags**:
   - แสดงปี พ.ศ./ค.ศ. ที่มุมขวาบนของการ์ดทุกใบเพื่อความรวดเร็วในการกวาดสายตา (Scannability)
   - ใช้สี Badge แยกความแตกต่างตามระดับดัชนี เช่น ฐานข้อมูลนานาชาติ (Indigo/Blue) และฐานข้อมูลในประเทศ (Violet/Purple)
4. **Preserve Anchor IDs**:
   - คง `id="paper-..."` ของการ์ดแต่ละใบไว้เสมอ เพื่อรองรับการคลิกมาจาก Search Modal หรือการส่งลิงก์แฮชตรงจากภายนอก


---

## 9. Universal Classroom Live Quiz Architecture (`projects/kahoot-classroom/`)

When building or extending real-time classroom quiz and assessment tools for teachers across any subject:
1. **3-Mode Configurable Student Identification**:
   - **Mode A (Default — Classroom Numbers `1` to `N`)**: Default to `1–40` (configurable `2–100`) with instant quick-pick chips on mobile so students can join in one tap without typing.
   - **Mode B (Prefix + Number)**: Custom prefix such as `S01–S40`, `M01–M35`, or workshop `T01–T53`.
   - **Mode C (Custom Named Roster)**: Paste `เลขที่, ชื่อ-นามสกุล` from Excel/Google Sheets or upload CSV to display student names on Host badges, leaderboards, podiums, and exported CSV reports.
2. **Dynamic Room PIN & Dual-Sync Isolation**:
   - Scope both `BroadcastChannel` (`kahoot_universal_${ROOM_PIN}`) and WSS MQTT topics (`apisit-man/kahoot/universal_${ROOM_PIN}/host` and `/player`) by `roomPin`, and embed `?role=player&pin=${ROOM_PIN}&mode=${mode}&count=${count}` in the QR code so multiple classrooms can run concurrently without crosstalk.
3. **Gamified Speed Bonus & Item Analysis**:
   - Default scoring to **Gamified Speed Bonus** (`+10` base points for correct answer + `+5, +4, +3, +2, +1` for the top 5 fastest correct responders per question), with an option for Standard 1-point assessment mode and an end-of-game **Classroom Item Analysis** (% correct per question).
4. **Companion User Guide Page (`guide.html` via `target="_blank"`)**:
   - Complex classroom tools should provide a dedicated companion manual page (e.g., `projects/kahoot-classroom/guide.html`) accessible via a prominent **"📖 คู่มือใช้งาน"** button in the Header and Studio Action Bar that opens in a new tab (`target="_blank" rel="noopener noreferrer"`), allowing teachers to reference instructions, copy Excel/CSV templates, or copy Google Apps Script snippets without interrupting a live classroom session.
5. **Category Card CTA Consistency (`category-*.html`)**:
   - All project cards within a category grid (e.g., `category-tools.html`) must use a **single uniform CTA button** at the bottom of the card (`inline-flex items-center justify-center gap-2 w-full px-5 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl`) with a concise label (e.g., `🏆 เปิดใช้งาน →`). Avoid stacking multiple full-width buttons or multi-line descriptive buttons inside a single grid card so all cards in the same row align cleanly at the bottom.

---

## 10. สถาปัตยกรรมเกมจับผิดภาพและการตรวจจับคลิกสัดส่วนแม่นยำ (Spot The Difference & Aspect-Correct Game Mechanics)

เมื่อพัฒนาหรือปรับปรุงเว็บเกมจับผิดภาพและเกมปริศนาเชิงเปรียบเทียบ (เช่น `projects/spot-the-difference/`):

1. **การคำนวณระยะรับคลิกแบบ Isotropic Euclidean Distance (Aspect Ratio Compensation)**:
   - เมื่อภาพเปรียบเทียบไม่ใช่สี่เหลี่ยมจัตุรัส (เช่น สัดส่วน $1024 \times 1536$ โดยมี $aspect = H / W = 1.5$):
   - การหาระยะทางในหน่วยเปอร์เซ็นต์ความกว้าง ต้อง **คูณ** ความต่างแกน $Y$ ด้วยอัตราส่วนภาพเสมอ:
     ```javascript
     const aspect = rect.height / rect.width;
     const dx = x - lvl.pct_x;
     const dyTop = (y - lvl.pct_y_top) * aspect;
     const dyBot = (y - lvl.pct_y_bot) * aspect;
     const dTop = Math.hypot(dx, dyTop);
     const dBot = Math.hypot(dx, dyBot);
     const hitRadius = lvl.radius || 6.8;
     ```
   - **ข้อควรระวัง:** ห้ามหารระยะ $Y$ ด้วย $aspect$ เด็ดขาด เพราะจะทำให้เขตรับคลิกแนวตั้งยืดออกเป็นวงรีขนาดใหญ่กว่าแนวนอนถึง $aspect^2$ เท่า (เช่น $2.25$ เท่า) ทำให้ผู้เล่นคลิกโดนพื้นที่ว่างก็ผ่านได้
2. **ระบบสุ่มคลังโจทย์แบบหมุนเวียนครบทุกภาพ (Exhaustive Fair Pool Shuffle)**:
   - เมื่อสุ่มเลือก $K$ ด่านจากคลัง $N$ ภาพ (เช่น สุ่มรอบละ 10 ภาพจากคลัง 33 ภาพ):
   - ในรอบที่ภาพที่ยังไม่เคยเล่นเหลือ $R < K$ (เช่น เหลือ 3 ภาพ): **ต้องนำ $R$ ภาพที่เหลือมาเป็นตัวยืนในชุดใหม่ทันที** จากนั้นจึงรีเซ็ตประวัติรอบ และสุ่มเติมอีก $K - R$ ภาพจากคลังใหม่ (โดยกันไม่ให้ซ้ำกับภาพที่เลือกไว้แล้ว) แล้วจึงสลับลำดับ (Shuffle)
   - วิธีนี้รับประกันว่าผู้เล่นจะได้เล่นครบ $100\%$ ของทุกภาพในคลังก่อนที่จะเริ่มพบภาพซ้ำ และไม่มีภาพใดถูกข้าม
3. **ระบบล็อกเกียรติบัตรและความปลอดภัยของสถานะผ่านด่าน (Certificate Gating & Round Completion)**:
   - **ห้าม** ตรวจสอบการจบรอบด้วยตำแหน่งด่านปัจจุบันเพียงอย่างเดียว (เช่น `curRunIdx === 9`) เพราะผู้เล่นสามารถกดข้ามไปด่านสุดท้ายได้
   - ตรวจสอบสถานะการผ่านจริงทุกด่านด้วย `runStars.every(s => s > 0)` ทั้งในโมดัลจบรอบ การเปิดดูเกียรติบัตร และการดาวน์โหลดไฟล์ PNG
   - หากผู้เล่นข้ามไปเล่นด่าน 10 แล้วตอบถูก ให้แสดงปุ่ม *"ไปยังด่านที่ยังไม่ผ่าน (ด่าน X) ➡️"* แทนการประกาศจบรอบเท็จ
4. **การบันทึกคำใบ้คงเหลือแยกรายด่าน (Per-Level Hint Persistence)**:
   - เก็บจำนวนคำใบ้ในอาร์เรย์ `hintsRemaining = Array(RUN_SIZE).fill(3)` และบันทึกลงใน `localStorage`
   - เมื่อผู้ใช้สลับด่านหรือรีเฟรชหน้าเว็บ จำนวนคำใบ้จะคงอยู่ตามจริงของด่านนั้น ไม่ถูกรีเซ็ตกลับเป็น 3 ทุกครั้ง
5. **การยกเลิก Timer Callback และการล็อกคลิกระหว่างโหลดภาพ (Async Image Load Guard)**:
   - เก็บ Timeout ID ของโมดัลฉลองชัย และสั่ง `clearTimeout(winTimeoutId)` ทันทีเมื่อผู้เล่นเปลี่ยนด่าน ป้องกันโมดัลเด้งทับผิดด่าน
   - เพิ่มสถานะ `isLoadingImage` เพื่อปิดการรับคลิกระหว่างที่เบราว์เซอร์กำลังโหลดภาพใหม่ และเปิดรับคลิกเมื่อ `img.onload` ทำงาน เพื่อป้องกันผู้เล่นคลิกตรวจพิกัดใหม่บนภาพเก่าที่ยังค้างอยู่บนหน้าจอ
6. **ระบบโหลดภาพล่วงหน้าอัจฉริยะและการเตรียมชุดโจทย์รอบถัดไป (Smart Priority Preloader & Next-Round Pre-Warming)**:
   - ห้ามใส่ `src` เริ่มต้นตายตัวในแท็ก `<img id="card-img">` เพื่อไม่ให้เบราว์เซอร์เสียแบนด์วิดท์โหลดภาพที่ไม่ได้ถูกสุ่มขึ้นมาเป็นด่านแรก
   - ใช้ `imageCache = new Map()` ร่วมกับ `scheduleRunPreload(curRunIdx)` โดยโหลดภาพด่านถัดไปที่ยังไม่ได้เล่น (`+1`, `+2`) ด้วยความสำคัญสูง (`fetchPriority = 'high'`) ก่อน แล้วทยอยโหลดภาพที่เหลือในรอบ 10 ภาพแบบคู่ขนานทีละ 2 ภาพ
   - เมื่อภาพในรอบปัจจุบันโหลดครบแล้ว ให้เรียก `ensureNextRunPrewarmed()` เพื่อสุ่มชุดโจทย์ 10 ภาพของรอบถัดไปรอไว้ล่วงหน้า (`prewarmedNextRun`) และสั่ง Preload ภาพแรกๆ ของรอบถัดไปทันที เพื่อให้การกดปุ่ม `"🔀 สุ่มเล่นรอบใหม่"` สลับภาพได้ทันทีแบบ 0ms
   - บีบอัดภาพโจทย์ทั้งหมดเป็น **Progressive JPEG (`800×1200 px`, `quality=84, optimize=True, progressive=True`)** เพื่อลดขนาดไฟล์ลง ~50% โดยคงความคมชัดและพิกัด `%` เดิม 100%
7. **ตราประทับเกียรติบัตรด้วย Photo Logo ประจำตัวผู้พัฒนา (Author Photo Logo Certificate Badge)**:
   - บนเกียรติบัตร Canvas ให้ใช้ภาพ Photo Logo ประจำตัวของ ดร.อภิสิทธิ์ (`assets/images/author-logo.png` ความละเอียดสูง 1024×1024 px) วาดภายในกรอบวงกลมสีทอง (`ctx.clip()`) พร้อมตั้งค่า `ctx.imageSmoothingEnabled = true` และ `ctx.imageSmoothingQuality = 'high'` แทนอิโมจิ เพื่อให้มีความคมชัดและสมดุลกับหน้าเกียรติบัตร

---

## Circuit / Node-Wire Editors: Professional Wiring Rules (learned from Circuit Lab review)

- **Never draw wires as a single Z/straight line.** Use a pure, testable router module (`wiring.js`): terminals on a fixed lattice (8 px), a short outward "stub" from each terminal, A* with a bend penalty and soft overlap penalty, component bodies + label boxes as obstacles, rounded corners (`Q` curves) and a dark casing under each wire.
- **Interaction:** support drag-from-terminal AND click-two-terminals; snap to nearest terminal (~28 px), green route preview + ring on a valid target, larger invisible hit circles (r 16), connected terminals change colour, wires get a wide transparent hit path.
- **Layering:** wires -> component bodies -> terminals (own top layer, otherwise overlapping `comp-hit` rects swallow terminal clicks) -> preview.
- **Placement:** snap all components to the lattice (also on import/example load); drop new parts into free space (never stacked); keep labels upright (counter-rotate) and outside the body.
- **Verify in a real browser** (puppeteer-core + local Chrome, screenshots) and add routing unit tests (orthogonal, starts/ends at terminals, never crosses bodies, all rotations). Install puppeteer-core in the scratch folder, register `page.on('dialog')` once before any `confirm()`.

---

## 11. มาตรฐานการตัดคำและตารางตัวอักษรภาษาไทย (Thai Grapheme & Word Search Grid Standard)

เมื่อพัฒนาเกมตารางตัวอักษรภาษาไทย เช่น Word Search (`applications/word-search-generator/`) หรือ Crossword:
1. **ห้ามใช้ `Intl.Segmenter('th', { granularity: 'grapheme' })` โดยตรงสำหรับการแบ่งช่องตาราง:**
   - ตามมาตรฐาน Unicode UAX #29 สระอำ (`\u0E33`, `ำ`) จะถูกรวมเข้ากับพยัญชนะหน้าเป็น 1 Grapheme (เช่น `น้ำ` -> `['น้ำ']`, `คำ` -> `['คำ']`) ทำให้คำพยางค์เดียวสระอำมีความยาวเพียง 1 ช่องและถูกตัดทิ้ง รวมถึงทำให้ช่องตารางเบียดกัน
   - ห้ามใส่ `'ำ'` เดี่ยวๆ ในอาร์เรย์ตัวอักษรสุ่ม (`THAI_BASE_FILLERS`) เพราะเมื่อเรนเดอร์โดยไม่มีพยัญชนะเกาะหน้า จะแสดงวงกลมประ (`◌ำ`)
2. **การแยกสระอำ (`\u0E33` -> `\u0E4D` + `\u0E32`) และการจับคู่พยัญชนะ+สระบนล่าง/วรรณยุกต์:**
   - แปลงลำดับพิมพ์ผิดของสระอำ+วรรณยุกต์ (`\u0E33([\u0E48-\u0E4B])` -> `$1\u0E33`) แล้วแยก `\u0E33` เป็น นิคหิต (`\u0E4D` เกาะบนพยัญชนะช่องแรก) + สระอา (`\u0E32` ในช่องถัดไป) เช่น `น้ำ` -> `['น้ํ', 'า']`, `ลำต้น` -> `['ลํ', 'า', 'ต้', 'น']`
   - ใช้ Regex `/[\u0E01-\u0E2E][\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*|[\u0E2F\u0E30\u0E32\u0E40-\u0E46]|[^\s\u0E31\u0E34-\u0E3A\u0E47-\u0E4E][\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*/gu` เพื่อจัดกลุ่มพยัญชนะต้นเข้ากับสระบน-ล่างและวรรณยุกต์อย่างแม่นยำ ไร้ปัญหา `◌ำ`
3. **ป้องกันตัวอักษรสุ่มสร้างคำซ้ำและห้ามใช้ `Math.random()` ใน `.sort()`:**
   - ในขั้นตอนเติมตัวอักษรสุ่ม (Filler Pass) ต้องตรวจสอบทั้งคำไม่สุภาพ (`BLOCKED_SUBSTRINGS`) และคำเป้าหมายในโจทย์ (`targetWordStrings`) เพื่อไม่ให้เกิดคำเฉลยซ้ำสองแห่งในตารางเดียวกัน
   - ใช้ Fisher-Yates Shuffle (`shuffleArray`) แทนการใช้ `Math.random()` ภายใน Comparator ของ `.sort()` เสมอ
4. **การพิมพ์ใบงาน A4 ที่ปลอดภัยจาก Dark Mode (`@media print`):**
   - บังคับ `background: #ffffff !important; color: #000000 !important;` และซ่อนส่วนควบคุมด้วย `.no-print` เพื่อให้พิมพ์ใบงานและแผ่นเฉลยลงกระดาษ A4 ได้คมชัดแม้ผู้ใช้เปิดโหมดมืดอยู่
5. **สถานะเริ่มต้นของฟอร์มกรอกคำศัพท์และตารางตัวอย่าง (Clean Empty Input State & Blank Grid Preview):**
   - ช่องกรอกชื่อหัวข้อและรายการคำศัพท์เริ่มต้นให้เป็นค่าว่าง (แสดง `0 คำ` และแสดงการ์ดแนะนำเริ่มต้น `#emptyState` ทางฝั่งขวาโดยไม่มีกล่องไอคอนตัวอักษร `ค้น` ด้านบนหัวข้อ)
   - แทรกตารางเปล่าตัวอย่าง (`#emptyGridPreview`) ระหว่างคำอธิบายและขั้นตอนการใช้งาน เพื่อแสดงโครงสร้างตารางจริงตามระดับความยากที่เลือก (`12 × 8`, `16 × 12`, หรือ `18 × 14`) แบบสดเมื่อคลิกสลับระดับความยาก
   - ไม่ใส่แถบปุ่มเลือกธีมวิชา/ชุดคำศัพท์สำเร็จรูป และไม่กรอกคำศัพท์เริ่มต้นไว้ล่วงหน้า ให้ใช้เพียงข้อความตัวอย่าง (`placeholder`) สีจางภายในช่องกรอกเพื่อเป็นแนวทางในการพิมพ์เท่านั้น

---

## 12. มาตรฐานระบบเสียงอ่านโจทย์วิทยาศาสตร์ด้วย Web Speech API (Educational Text-to-Speech Standard)

เพื่อสนับสนุนการเรียนรู้ที่เข้าถึงได้สำหรับทุกคน (Inclusive Classroom & Accessibility) ในเกมวิ่งหรือซิมมูเลชันที่มีการทดสอบคำถาม:
1. **การตั้งค่าเสียงภาษาไทย (`th-TH`):**
   - ตรวจสอบ `window.speechSynthesis` และดักฟังเหตุการณ์ `speechSynthesis.onvoiceschanged`
   - ค้นหาเสียงภาษาไทย `voice.lang === 'th-TH' || voice.lang.startsWith('th')` หากไม่พบให้ใช้ค่าปริยาย
   - ปรับความเร็วเสียง (Rate) ให้เหมาะสมกับการเล่นเกม (~`1.05 - 1.1x`) เพื่อให้อ่านคำถามจบก่อนที่ผู้เล่นจะถึงจุดตัดสินใจ
2. **การป้องกันเสียงชนหรือค้าง (Cancellation & Cleanup):**
   - ก่อนสั่ง `speechSynthesis.speak()` ข้อความใหม่ ต้องสั่ง `speechSynthesis.cancel()` ก่อนเสมอ
   - เมื่อผ่านประตูคำถาม, ผู้เล่นหยุดเกม (Pause), จบรอบ (End), หรือกดเริ่มรอบใหม่ ต้องสั่ง `speechSynthesis.cancel()` ทันทีเพื่อไม่ให้เสียงค้าง
3. **ปุ่มควบคุมและการตั้งค่า (User Choice & Controls):**
   - จัดเตรียมปุ่มไอคอนลำโพง (`#btnSpeakQuiz` / "ฟังโจทย์") บนการ์ดคำถาม เพื่อให้ผู้เล่นสามารถคลิกฟังคำถามซ้ำได้ตลอดเวลา
   - มีสวิตช์เปิด/ปิด "เสียงอ่านโจทย์ (TTS)" ในหน้าตั้งค่า และบันทึกค่าลง `localStorage` ตามความต้องการของผู้เล่น

---

## 13. มาตรฐานความคมชัด Dark Mode, ป้ายสลับภาษาบน Windows และการซิงค์จำนวนสื่อกลาง (Dark Mode `brand-950`, Windows Flag Safety & Centralized Catalog Sync)

1. **ต้องกำหนดค่าสี `950: '#2e1065'` ใน `colors.brand` ของ `tailwind.config` ทุกหน้า (หรือโหลด `assets/js/tailwind-config.js`):**
   - เมื่อใช้คลาส `bg-brand-50 dark:bg-brand-950/30` (หรือ `/40`, `/50`, `/80`) หาก `tailwind.config` กำหนด `brand` เพียง `50..900` โดยขาด `950` ตัว Tailwind Play CDN จะไม่สร้างกฎ CSS สำหรับ `dark:bg-brand-950/*` ส่งผลให้ในโหมดมืดพื้นหลังยังคงเป็นสีสว่าง `#f5f3ff` (`bg-brand-50`) ซ้อนกับตัวอักษรสีอ่อน (`dark:text-brand-300`) จนอ่านไม่ออก
   - ตรวจสอบให้แน่ใจว่ามี `950: '#2e1065'` ครบทุกไฟล์ที่มีบล็อก `tailwind.config` และเติม `<link rel="preconnect" href="https://cdn.tailwindcss.com" crossorigin>` ใน `<head>`
2. **ห้ามใช้อิโมจิธงชาติ (`🇬🇧`, `🇺🇸`, `🇹🇭`) ในปุ่มสลับภาษาหรือป้าย UI:**
   - บนระบบปฏิบัติการ Windows ฟอนต์ระบบจะไม่เรนเดอร์ Regional Indicator Flag Emoji เป็นรูปธงชาติ แต่จะแสดงเป็นตัวอักษรย่อซ้ำ เช่น `GB EN` หรือ `TH TH`
   - ให้ใช้ป้ายข้อความสะอาดตา `EN` / `TH` (หรือ `ไทย` / `English`) ในปุ่มสลับภาษาแทน และหากต้องการแสดงธงชาติประกอบเนื้อหาบทความให้ใช้ SVG จาก `flagcdn.com` เท่านั้น (ยกเว้น `<option>` เลือกสัญชาตินักแข่งภายในเกมแข่งรถ)
3. **ห้ามใส่ `🔍` ซ้ำใน `placeholder` เมื่อช่องค้นหามีไอคอน `<svg>` อยู่แล้ว:**
   - ช่อง `<input>` ที่วาง `<svg>` ค้นหาแบบ `absolute left-3` (`pl-9` / `pl-10`) ห้ามขึ้นต้น `placeholder` ด้วยอิโมจิ `🔍` ซ้ำ
4. **การซิงค์จำนวนสื่อการเรียนรู้จากแหล่งข้อมูลกลาง (`window.SITE_CATALOG`):**
   - อ้างอิงจำนวนสื่อทั้งหมดและรายหมวดหมู่จาก `window.SITE_CATALOG` ใน `assets/js/main.js` ร่วมกับแอตทริบิวต์ `[data-catalog-count]` และตรวจสอบความถูกต้องอัตโนมัติด้วย `node --test "tests/verify_category_structure.test.js"` ทุกครั้งที่เพิ่มหรือย้ายสื่อ
   - ปุ่ม CTA การ์ดสื่อหน้าแรกต้องใช้ `whitespace-nowrap`, ใส่ `shrink-0` บนไอคอน `<svg>`, และกระชับข้อความปุ่มไม่ให้ตัดขึ้นบรรทัดใหม่
5. **การอัปเดตซิมมูเลชันที่มีไฟล์ Bundle และป้องกัน HUD ทับซ้อน:**
   - ซิมมูเลชันที่มีไฟล์รวมสคริปต์ เช่น `applications/human-atlas/` (`node build.js` -> `bundle.js`, `bundle-en.js`) และ `applications/roller-coaster/` (`js/track-renderer.js` + `bundle.js`, `bundle-en.js`) ต้องอัปเดตทั้งไฟล์ต้นฉบับและไฟล์ Bundle พร้อมปรับ `?v=YYYYMMDD` เพื่อล้างแคชบนเบราว์เซอร์
   - ป้ายชี้ตำแหน่ง 3D->2D (เช่น Human Atlas callout pills) และป้ายความสูงโหนดราง (Roller Coaster node height labels) ต้องมีระบบตรวจจับการชนกันในพิกัดหน้าจอ (2D Screen-Space Collision Avoidance & Safe-Zone Clamping) เพื่อไม่ให้ซ้อนทับแผง HUD หรือตัวรถไฟ

---

## 14. มาตรฐานสื่อจำลองฟิสิกส์แบบเน้นภาพจำลองเป็นศูนย์กลาง (Simulation-First Decluttered Physics Lab Standard)

เมื่อออกแบบหรือปรับปรุงห้องทดลองเสมือนจริงทางวิทยาศาสตร์/ฟิสิกส์ (เช่น `projects/photoelectriceffect/`):

1. **สัดส่วนเน้น Simulation เป็นพระเอก (8:4 Visual-First Split)**:
   - จัดเลย์เอาต์บนเดสก์ท็อปเป็น **ฝั่งซ้าย 8 คอลัมน์ (Simulation Canvas เด่นใหญ่)** และ **ฝั่งขวา 4 คอลัมน์ (สไลเดอร์ปรับตัวแปร + กราฟสดขนาดกะทัดรัด)** ให้จบครบในมุมมองหน้าจอเดียวโดยไม่ต้องเลื่อนจอยาว
   - ผนวกอุปกรณ์วัดค่าในวงจร (เช่น แหล่งจ่ายไฟ `V` และแอมมิเตอร์ `I` พร้อมจุดประจุไหลในสายไฟ) เข้าไปในผืนผ้าใบ Canvas เดียวกัน เพื่อให้ผู้เรียนเห็นความเชื่อมโยงทางกายภาพทันทีโดยไม่ต้องแยกกล่องมาตรวัดขนาดใหญ่หลายกล่อง
2. **ลดทอนข้อความและสมการให้เหลือเฉพาะหัวใจสำคัญ**:
   - แสดงแถบค่าตัวเลขหลักเพียง **4 ช่องสั้นๆ** ใต้จอจำลอง คู่กับ **สมการหลักเพียงสมการเดียว** (เช่น $K_{\max} = hf - \Phi$) ที่เรนเดอร์ด้วย `katex.render()` อย่างสะอาดตา (ห้ามมีเครื่องหมาย `$` ดิบตกค้างใน HTML เด็ดขาด)
   - หลีกเลี่ยงการใส่ตารางบันทึกผลหลายคอลัมน์ บทความทฤษฎียาวหลายย่อหน้า หรือคำอธิบายเชิงวิชาการยาวใต้กราฟ (จำกัดคำอธิบายใต้กราฟไม่เกิน **1 บรรทัดสั้นๆ**)
3. **ความสอดคล้องของโมเดลฟิสิกส์ 100% (Single-Source Physics & Spectrum Sync)**:
   - ใช้ฟังก์ชันคำนวณค่าทางฟิสิกส์ชุดเดียวกันระหว่างตัวเลขมิเตอร์และเส้นกราฟทุกแผ่น เพื่อรับประกันว่าจุดสถานะปัจจุบัน (Operating Point Dot) เกาะอยู่บนเส้นกราฟแม่นยำ 100% ทุกสภาวะ
   - สไลเดอร์สเปกตรัมแสง (`.spectrum-slider`) ต้องคำนวณตำแหน่ง `%` ของสี CSS `linear-gradient` ตามสัดส่วนความยาวคลื่นจริง $(\lambda - \lambda_{\min}) / (\lambda_{\max} - \lambda_{\min})$ พร้อมแสดงขีดบอกขีดเริ่ม ($\lambda_0$) และระบุชื่อย่านสีแสงความยาวคลื่นเดี่ยวให้ถูกต้องตามหลักฟิสิกส์ (เช่น `แสงสีม่วง`, `แสงสีแดง`, `รังสี UV` — ห้ามเรียกแสงความยาวคลื่นเดี่ยวว่า `"แสงขาว"`)
