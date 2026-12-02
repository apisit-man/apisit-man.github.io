# AI Ethics Sprint integration

โฟลเดอร์นี้เป็นเกมใหม่ แยกจาก Interactive Quiz เดิมโดยใช้ Firebase path `ethics_game/`.

## ต้องทำเองก่อนใช้งาน

1. `config.js` ใส่ค่า Firebase ของโปรเจกต์ `ipstquiz` ให้แล้ว โดยใช้ค่าเดียวกับ Interactive Quiz เดิม
2. ตรวจว่า `questions.csv` อยู่ข้าง `host.html` และ `player.html`
3. เพิ่มการ์ดใน `admin.html` ให้ลิงก์ไป `applications/ethics-game/host.html`
4. เปิด Firebase Realtime Database และตั้ง Rules สำหรับ path `ethics_game` ให้เหมาะกับการใช้งานจริง
5. เปิดหน้า Host ผ่าน Admin Hub แล้วกดสร้างห้อง → เปิดรับผู้เล่น

## เพิ่มการ์ดใน Admin Hub

วางลิงก์นี้เป็นการ์ดใหม่ภายใน `hubSection` ของ `admin.html`:

```html
<a href="applications/ethics-game/host.html">
  <h2>AI Ethics Sprint</h2>
  <p>เปิดห้องเกมจริยธรรม AI สำหรับกิจกรรมอบรม</p>
  <span>เปิดแผงควบคุม →</span>
</a>
```

## Firebase ที่คุณต้องทำเอง

ใน Firebase Console:

1. เลือกโปรเจกต์เดิมของคุณ
2. เปิด Realtime Database
3. สร้าง/ตรวจ Web App แล้วคัดลอก Firebase config มาใส่ใน `config.js`
4. ทดสอบด้วยห้องหนึ่งห้องก่อนใช้งานจริง

เกมนี้ใช้ข้อมูลใต้ `ethics_game/rooms/{roomId}` เท่านั้น และไม่ใช้ `live_quiz/` ของระบบเดิม

> หมายเหตุ: รุ่นแรกนี้คำนวณคะแนนโดย Host จากคำตอบใน Firebase เพื่อให้ติดตั้งง่าย หากต้องการป้องกันการแก้ข้อมูลจากผู้เล่นอย่างเข้มงวด ควรเพิ่ม Firebase Authentication/Cloud Functions และ Rules ที่ล็อกการเขียน state กับคะแนนไว้ฝั่งเซิร์ฟเวอร์

## ไฟล์ที่มีอยู่แล้วใน workspace นี้

- `host.html`: หน้า Admin/Host
- `player.html`: หน้าผู้เล่น
- `host.js`, `player.js`: logic ของเกม
- `common.js`: Firebase, room และ CSV helpers
- `ethics-game.css`: style แยกจากเกมเดิม

ระบบนี้ยังไม่ใช้ `live_quiz` และไม่แก้ไข `quiz.html` หรือ `quiz-host.html`.

