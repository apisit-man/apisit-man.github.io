# SCAMPER QUEST Online — Playable Pilot v0.3

เกมกระดาน SCAMPER แบบ Cooperative สำหรับนักเรียน ป.4–ม.6 (ภาษาไทย) พร้อมโหมดทดลองบนเครื่องเดียว และระบบห้องออนไลน์ผ่าน GitHub Pages + Firebase Authentication + Realtime Database + Cloud Functions.

## เล่นได้ทันทีโดยไม่ต้องใช้ Firebase

1. แตกไฟล์ ZIP
2. เปิด Terminal ในโฟลเดอร์นี้
3. รัน `python -m http.server 8000`
4. เปิด `http://localhost:8000` แล้วเลือก **ทดลองเล่นทันที** หรือกรอกจำนวนทีม/ภารกิจแล้วเริ่มเล่น
5. ทอยลูกเต๋า → ส่งไอเดีย → ครูให้คะแนน → Collaboration → Final Innovation → Export CSV/JSON/Print

> โหมด Demo ใช้อุปกรณ์ **เครื่องเดียว** และบันทึกสถานะใน `localStorage` ของเบราว์เซอร์เครื่องนั้น ไม่ใช่การเล่นออนไลน์หลายเครื่อง

## เนื้อหาและภาพ

- กระดาน SVG **28 ช่อง** วาดบนภาพเกาะ SCAMPER QUEST (พิกัดและชนิดช่องกำหนดด้วยข้อมูลจริง ไม่อิงการนับช่องที่ AI วาด)
- การ์ด SCAMPER 7 ภาพ; Collaboration 1 ภาพ; Mission โรงเรียนไร้ขยะ 1 ภาพ; ภาพกระดาน 1 ภาพ
- คลัง SCAMPER **70 ข้อ**, Mission **20 เรื่อง** (`data/content.json`)
- คำถามแสดงก่อนภาพตัวอย่างเพื่อไม่ชี้นำคำตอบ
- ภาพ WebP รวมประมาณ 1 MB

## โครงสร้างไฟล์

```
index.html, how-to-play.html, config.js
css/site.css
js/app.js, js/online.js, js/content.js, js/game-core.js
assets/board/*.webp, assets/cards/*.webp
data/content.json
functions/src/index.cjs, game-core.cjs, content.cjs, validation.cjs
functions/test/*.test.cjs
functions/scripts/grant-teacher.cjs
firebase.json, database.rules.json
scripts/build-content.py
docs/DEPLOY_TH.md, docs/TEST_REPORT.md
```

## อัปโหลดบน GitHub Pages

คัดลอกเฉพาะ `index.html`, `how-to-play.html`, `config.js`, `css/`, `js/`, `assets/` ไปที่ Repository ของคุณใน `projects/scamper-quest/` แล้ว Commit/Push จะเล่น Demo ได้ทันทีที่

`https://apisit-man.github.io/projects/scamper-quest/`

ส่วน `functions/`, `firebase.json` และ `database.rules.json` **ไม่จำเป็นต้องอัปโหลดเป็นส่วนของเว็บสาธารณะ**; ใช้ Deploy กับ Firebase จากเครื่องผู้พัฒนา อ่าน `docs/DEPLOY_TH.md` ก่อนเปิด Online Mode.

## ทดสอบ

- ทดสอบตรรกะเกม: `node --test functions/test/*.test.cjs` (ไม่ต้องติดตั้ง Dependencies)
- ทดสอบหน้าเว็บ: เล่นด้วยเบราว์เซอร์ (Chromium/Chrome/Edge) โดยทอยและส่งคำตอบครบทุกตา
- **ยังไม่ทดสอบ Firebase End-to-End** เพราะต้องการ Firebase Project และการ Deploy จริงของเจ้าของระบบ

## ข้อจำกัด

- Frontend ใน `config.js` ยังไม่มีค่า Firebase ของคุณ โหมด Online จึงยังไม่ใช้งานจนกว่าจะตั้งค่าและ Deploy
- การใช้ Functions ต้องใช้ Firebase Blaze; มีโอกาสคิดค่าบริการตามการใช้งาน และ Budget Alert ไม่ใช่ Hard Cap
- GAS/Sheets แบบอัตโนมัติเป็น Milestone ถัดไป: รุ่นนี้ส่งออก CSV ให้ครูนำเข้า Sheets ได้แล้ว
- ไม่มีระบบทบทวน/แก้ไขคะแนนย้อนหลัง การซิงก์ผู้เล่นที่เปลี่ยนเครื่อง และระบบลบข้อมูลอัตโนมัติ
- ไม่ใช้ AI ประเมินไอเดีย ครูเป็นผู้ให้คะแนนตามเกณฑ์

**ห้ามอัปโหลด Private Key, Service Account JSON, รหัสผ่าน หรือข้อมูลนักเรียนที่ระบุตัวตนจริงลง Repository**
