---
name: author-branding-rules
description: >-
  Editorial guidelines, personal branding standards, and strict institutional independence rules for Dr. Apisit's personal website.
  Use whenever creating, writing, or updating articles, author profiles, cards, metadata, Schema.org, or footer credits
  to ensure complete independence from organizational affiliations (strictly prohibiting institutional branding while preserving factual bibliographic citations).
---

# Personal Branding & Editorial Independence Guidelines

This skill enforces strict editorial independence for all works published on Dr. Apisit Tongchai's personal website and research portfolio (`apisit-man.github.io`).

---

## 1. Foundational Principle: Complete Institutional Independence

All articles, educational simulations, games, and research projects hosted on `apisit-man.github.io` are created **strictly in Dr. Apisit Tongchai's personal capacity as an independent scholar, educator, and technologist**.

* **Under NO circumstances** should any work imply official endorsement, representation, or institutional output of his workplace.
* Keep all projects strictly branded under his personal name and scholarly identity.

---

## 2. Strictly Prohibited Terms in Branding & Badges

Never include or reference any of the following terms in newly created project branding, author bylines, primary hero banners, bio badges, or Schema.org author metadata:

* ❌ `สสวท.`
* ❌ `สสวท`
* ❌ `ผู้เชี่ยวชาญ สสวท.`
* ❌ `ผู้เชี่ยวชาญด้านเทคโนโลยี สสวท.`
* ❌ `IPST` (as an affiliation/employer title)
* ❌ `The Institute for the Promotion of Teaching Science and Technology`

---

## 2.1 Protected Factual Citations & Bibliography Whitelist (ข้อยกเว้นทางบรรณานุกรมและประวัติผลงาน)

> [!IMPORTANT]
> **Factual and historical accuracy must always be preserved.** The prohibition above applies strictly to **author branding and institutional endorsement**, NOT to factual academic citations or historical records.

The following items are **explicitly whitelisted and must NEVER be modified, censored, or rewritten** during audits, refactorings, or bug fixes:

1. **Published Journal & Magazine Names (ชื่อวารสารและนิตยสารที่ตีพิมพ์จริง):**
   * References such as `นิตยสาร สสวท.` or `IPST Magazine` in publication lists, citations, or article cards are historical facts of publication venues and must remain exact as published.
2. **Official Contact Channels (ช่องทางติดต่อทางการ):**
   * Institutional email addresses (e.g., `atong@ipst.ac.th`) provided in contact cards or About sections must remain intact as configured by the author.
3. **External Reading Links & Media Hosts:**
   * External links hosting original articles or e-magazines (e.g., `emagazine.ipst.ac.th`) are legitimate source links and must not be altered.
4. **Historical Career / Education Records:**
   * Accurate historical employment or educational background in CV / Resume sections.

---

## 3. Approved Standard Titles & Persona

When writing author bylines, badges, or biographical metadata, choose strictly from these independent scholarly descriptors:

### In Thai:
* **ชื่อ-สกุล**: ดร.อภิสิทธิ์ ธงไชย
* **ตำแหน่ง/บทบาท (Badge)**: 
  * `นักวิจัยและนักการศึกษา`
  * `นักวิชาการอิสระด้านสะเต็มศึกษาและ AI`
  * `ผู้เชี่ยวชาญด้านการจัดการเรียนรู้วิทยาศาสตร์และ AI`
* **วุฒิการศึกษา/ความเชี่ยวชาญ**:
  * `Ph.D. วิทยาศาสตร์และเทคโนโลยีศึกษา`
  * `นักพัฒนาสื่อนวัตกรรมการเรียนรู้เชิงปฏิสัมพันธ์`

### In English:
* **Name**: Dr. Apisit Tongchai
* **Title / Role**:
  * `Independent Educator & Researcher`
  * `STEM & AI Education Specialist`
  * `Ph.D. in Science & Technology Education`

---

## 4. Standard HTML Author Profile Template

```html
<div class="flex items-center gap-4 pt-4 border-b border-slate-200/60 dark:border-slate-800/60 pb-6">
    <img src="../assets/images/profile-transparent.png" alt="ดร.อภิสิทธิ์ ธงไชย" class="w-12 h-12 object-contain drop-shadow-md">
    <div>
        <div class="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <span>ดร.อภิสิทธิ์ ธงไชย</span>
            <span class="text-brand-600 dark:text-brand-400 text-xs px-1.5 py-0.5 rounded bg-brand-50 dark:bg-brand-950 border border-brand-200 dark:border-brand-800">
                นักวิจัยและนักการศึกษา
            </span>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Ph.D. วิทยาศาสตร์และเทคโนโลยีศึกษา • ผู้เชี่ยวชาญการจัดการเรียนรู้ด้านวิทยาศาสตร์และ AI
        </p>
    </div>
</div>
```

---

## 5. Standard Schema.org JSON-LD Template

```json
{
  "@context": "https://schema.org",
  "@type": "ScholarlyArticle",
  "author": {
    "@type": "Person",
    "name": "ดร.อภิสิทธิ์ ธงไชย",
    "jobTitle": "นักวิชาการและนักวิจัยด้านการศึกษา (Educator & Researcher)",
    "url": "https://apisit-man.github.io/about.html"
  }
}
```

---

## 6. Pre-Commit Verification Checklist

Before committing any new article or feature:
1. Verify that new author bylines, hero badges, and Schema.org metadata use approved independent titles (`นักวิจัยและนักการศึกษา` or `Independent Educator & Researcher`).
2. Verify that meta keywords do not imply that the website is an official institutional outlet.
3. **DO NOT flag or rewrite existing bibliographic citations** (e.g. `นิตยสาร สสวท.`, `IPST Magazine`) or valid contact channels as violations.
4. **Verify Navigation Bar:** Ensure NO "ดาวน์โหลด CV" / "Download CV" link is present in the header/navbar or mobile drawer menu.

---

## 7. CV Placement & Navigation Integrity (การจัดวาง CV และกฎแถบนำทาง)

> [!IMPORTANT]
> **CV Download Placement Rule (Commit `1220e3a: refactor(ui): streamline CV download placement and hero CTA buttons`):**
> 1. **Strictly Prohibited in Global Navigation:** ห้ามใส่ปุ่มหรือลิงก์ "ดาวน์โหลด CV" (Download CV) ในแถบนำทางส่วนหัว (Navbar / Header Menu) หรือใน Drawer Menu บนอุปกรณ์พกพาในทุกหน้าของเว็บไซต์โดยเด็ดขาด
> 2. **Exclusive Location:** ลิงก์ดาวน์โหลด CV (`apisit_cv.pdf`) ได้รับอนุญาตให้จัดวางได้ **เฉพาะในหน้าประวัติส่วนตัว (Biography / `about.html`)** เท่านั้น โดยวางเป็นลิงก์ละเอียดอ่อน (Subtle Link) ในส่วนการ์ดติดต่อ/ประวัติส่วนตัวท้ายหน้า
> 3. **Standard Navbar Items (5 รายการมาตรฐานที่ต้องตรงกัน 1:1 ระหว่างไทยและอังกฤษ):**
>    - `ประวัติผู้จัดทำ` / `About Me` (href="about.html" หรือ "../about.html") — ลิงก์ไปยังหน้าประวัติส่วนตัวเสมอ
>    - `คลังสื่อการสอน` / `Learning Resources` (href="#innovations" หรือ "index.html#innovations")
>    - `บทความและไอเดีย` / `Articles & Insights` (href="research.html#articles" หรือ "research-en.html#articles")
>    - `งานวิจัยและวิชาการ` / `Academic Research` (href="research.html#research" หรือ "research-en.html#research")
>    - `ติดต่อ` / `Contact` (href="about.html#contact" หรือ "../about.html#contact")
>    - ปุ่มค้นหา (Search), สลับธีม Dark/Light และสลับภาษา EN/TH
> 4. **Bilingual Parity (ความสอดคล้องสองภาษา):** ตรวจสอบให้แน่ใจว่าหน้า `index-en.html` มีโครงสร้าง Navbar เหมือนกับ `index.html` เสมอ (5 เมนูหลักเท่ากัน ไม่ตกหล่นและไม่มีเมนูซ้ำซ้อน เช่น ห้ามมี `About Me` ซ้ำสองครั้ง) โดยเชื่อมโยงไปยัง `About Me` (about.html) และต้องไม่มีปุ่ม "Download CV" ปรากฏบน Header หรือ Drawer Menu

---

## 8. Humility & Anti-Self-Aggrandizement Guidelines (หลักความถ่อมตนและการเลี่ยงการเน้นชื่อตนเองเกินควร)

> [!IMPORTANT]
> **หลักการลดความเด่นและการโอ้อวดตนเอง (Tone of Humility & Professional Demeanor):**
> 1. **ห้ามใส่ชื่อ 'ดร.อภิสิทธิ์ ธงไชย' ซ้ำๆ ในทุกหัวข้อย่อยหรือคำถาม FAQ:** การใส่ชื่อซ้ำในหัวข้อคำถาม เช่น *"ดร.อภิสิทธิ์ ธงไชย คือใคร?", "ดร.อภิสิทธิ์ ธงไชย มีประวัติการศึกษาอย่างไร?", "ดร.อภิสิทธิ์ ธงไชย มีความเชี่ยวชาญด้านใด?"* ทำให้ดูเด่น โอ้อวดตนเองเกินควร และขาดความเป็นมืออาชีพ
> 2. **ใช้ชื่อหัวข้อคำถามแบบกระชับ สุภาพ เป็นกลาง:**
>    - ใช้หัวข้อหลัก: `คำถามที่พบบ่อย (FAQ)` แทนการใช้ `คำถามที่พบบ่อยเกี่ยวกับ ดร.อภิสิทธิ์ ธงไชย`
>    - คำถามที่ 1: `ประวัติและบทบาทการทำงานโดยสังเขปเป็นอย่างไร?`
>    - คำถามที่ 2: `มีประวัติการศึกษาและคุณวุฒิทางวิชาการอย่างไร?`
>    - คำถามที่ 3: `มีความเชี่ยวชาญและงานที่สนใจในด้านใดบ้าง?`
>    - คำถามที่ 4: `สามารถติดต่อหรือติดตามผลงานได้ทางช่องทางใดบ้าง?`
> 3. **การกล่าวถึงชื่อในเนื้อหา:** ให้ระบุชื่อเต็มและวุฒิการศึกษาอย่างเป็นทางการเฉพาะในคำตอบ (Answer body) ย่อหน้าแรกเพียงครั้งเดียว เช่น `ดร.อภิสิทธิ์ ธงไชย (Dr. Apisit Tongchai) เป็นนักวิจัยและนักการศึกษา...` เพื่อความถูกต้องทางชีวประวัติและการสืบค้นของระบบ AI (Perplexity, ChatGPT, Gemini, Copilot) โดยไม่ทำให้ผู้อ่านรู้สึกว่าเป็นการโอ้อวดตนเอง
