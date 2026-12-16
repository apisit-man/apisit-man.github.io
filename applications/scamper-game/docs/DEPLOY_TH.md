# คู่มือติดตั้ง SCAMPER QUEST Online (GitHub Pages + Firebase) — v0.3

## 0. สถานะก่อนเริ่ม

โหมด Demo ใช้ได้โดยไม่ต้องกำหนดค่า Firebase; โหมด Online ต้องมี Firebase Project ที่คุณเป็นเจ้าของ และเปิดแผน **Blaze** เพื่อ Deploy Cloud Functions รุ่น 2. ไม่ต้องซื้อ Web Hosting เพิ่ม แต่ไม่สามารถรับประกันค่าใช้จ่ายเป็นศูนย์ได้

## 1. Firebase Console

1. เข้า `https://console.firebase.google.com/` แล้วสร้าง Firebase Project ใหม่สำหรับเกม
2. ไป Authentication → Sign-in method เปิด **Google** และ **Anonymous**
3. Authentication → Settings → Authorized domains เพิ่ม `apisit-man.github.io` และโดเมนที่ใช้ทดสอบ (หากเหมาะสม)
4. สร้าง **Realtime Database** (เลือก Region ที่ใกล้ผู้ใช้และจด Database URL จริง)
5. เพิ่ม Web App แล้วคัดลอก Firebase Web config (`apiKey`, `authDomain`, `databaseURL`, `projectId`, `appId`)
6. อัปเกรด Firebase Project เป็น **Blaze** สำหรับการ Deploy Cloud Functions และตั้ง Billing Budget + Alerts (ไม่ใช่การปิดค่าใช้จ่ายอัตโนมัติ)
7. พิจารณาเปิด Firebase App Check/reCAPTCHA Enterprise ก่อนเปิดสาธารณะ และตั้ง `ENFORCE_APPCHECK=true` ในสภาพแวดล้อม Functions ตามเอกสาร Firebase

## 2. เครื่องผู้พัฒนา

ต้องติดตั้ง Node.js 22, npm, Firebase CLI และมีสิทธิ์ Deploy โครงการ Firebase

```bash
npm install -g firebase-tools
firebase login
firebase use --add
cd functions
npm install
cd ..
firebase deploy --only database,functions
```

ให้สร้าง `.firebaserc` โดยคัดลอกจาก `.firebaserc.example` แล้วแทน `REPLACE_WITH_YOUR_FIREBASE_PROJECT_ID` หรือใช้ `firebase use --add`. อย่า Deploy ไปยัง Project อื่นโดยไม่ตั้งใจ

Cloud Functions จะใช้ Firebase Admin SDK เขียน Database ที่เชื่อถือได้ ส่วนหน้าเว็บไม่มีสิทธิ์เขียน Game State โดยตรง

## 3. ตั้งค่า Frontend

แก้ไฟล์ `config.js` เป็น

```js
window.SCAMPER_APP_CONFIG = {
  firebase: {
    apiKey: 'PUBLIC_WEB_API_KEY',
    authDomain: 'YOUR_PROJECT.firebaseapp.com',
    databaseURL: 'https://YOUR_REALTIME_DATABASE_URL',
    projectId: 'YOUR_PROJECT',
    appId: 'YOUR_APP_ID'
  },
  functionsRegion: 'asia-southeast1',
  appCheckSiteKey: ''
};
```

Web config ใช้ฝั่ง Client ได้ตาม Firebase SDK แต่ **ห้ามใส่ Private Key, Service Account JSON หรือ API Secret** ลงในไฟล์นี้

นำเฉพาะไฟล์ Frontend (`index.html`, `how-to-play.html`, `config.js`, `css/`, `js/`, `assets/`) ไปวางใน `apisit-man.github.io/projects/scamper-quest/` แล้ว Commit/Push โดยไม่ต้อง Build ด้วย Vite

## 4. แต่งตั้งครูคนแรก

1. เปิด URL เว็บเกมแล้วเข้าสู่ระบบ Google
2. หากยังไม่ได้รับสิทธิ์ ระบบจะแสดง UID ของครู
3. Firebase Console → Realtime Database → เพิ่ม `teacherAccess/{UID}` ด้วยข้อมูล:

```json
{"role":"teacher","enabled":true,"grantedAt":1760000000000}
```

ตัวเลข `grantedAt` เป็นตัวอย่าง; สามารถใช้ timestamp ปัจจุบันจริง. กด Refresh หรือออกและเข้าสู่ระบบใหม่ ระบบจะตรวจสิทธิ์ใหม่

อีกทางเลือก: ให้เจ้าของระบบรัน `functions/scripts/grant-teacher.cjs` โดยใช้ Application Default Credentials ที่เก็บไว้อย่างปลอดภัยและใส่ `FIREBASE_DATABASE_URL` จาก Project จริง

## 5. ทดสอบห้องออนไลน์

1. ครู Google Login → Create Room (เลือก 2 ทีมขึ้นไป)
2. เปิด URL เกมใน **Incognito หรืออุปกรณ์อีกเครื่อง** กรอก Room Code และชื่อเล่น โดยระบบจะใช้ Anonymous Authentication
3. เพิ่มนักเรียนอีกคนและจัดให้แต่ละทีมมีผู้เล่นอย่างน้อยหนึ่งคน
4. ครูกด Start Game; ทุกเครื่องควรเห็นกระดานเดียวกัน
5. ทดลองทอยลูกเต๋า ส่งคำตอบ ประเมิน Fusion และจบเกม
6. ระหว่างเกม Refresh เครื่องนักเรียนที่เข้าห้องแล้ว และตรวจว่า `resumeRoom` กลับเข้าห้องเดิมโดยใช้ Anonymous UID เดิม
7. ทดสอบผู้เล่นคนละห้องอ่านข้อมูลกันไม่ได้และผู้เล่นแก้คะแนนผ่าน Client ไม่ได้
8. ครูส่งออก CSV/JSON แล้วนำ CSV เข้าสู่ Google Sheets ตามต้องการ

## 6. ความปลอดภัย/ข้อมูลผู้เยาว์

- อย่าเผยแพร่ Service Account หรือโทเคนการเข้าถึงใด ๆ
- Database Rules ใช้ Default Deny; Students อ่านเฉพาะห้องที่เป็นสมาชิก และแก้ Game State โดยตรงไม่ได้
- `teacherAccess` ต้องสร้างโดยผู้ดูแลระบบจาก Console/Trusted Environment เท่านั้น
- ไม่ควรเก็บชื่อจริง เลขประจำตัวนักเรียน อีเมล หรือข้อมูลอ่อนไหวในชื่อเล่น/คำตอบ
- ควรแจ้ง Privacy Notice และกำหนดสิทธิ์ลบข้อมูลตามระยะเวลาที่เหมาะสม **โค้ดรุ่นนี้ยังไม่มี Automatic Data Retention Cleanup** ต้องจัดการลบด้วยผู้ดูแลระบบจนกว่าจะพัฒนาระบบอัตโนมัติ
- ยังไม่ได้ทำ Firebase Emulator Integration Tests บน Project จริง ต้องทดสอบก่อนเปิดสาธารณะ
- Room Code ไม่ใช่ระบบยืนยันตัวตน ต้องใช้ UID + Membership ตรวจทุกคำสั่ง
- Anonymous UID บนเบราว์เซอร์เดิมกลับห้องเดิมได้ แต่หากล้างข้อมูลเว็บไซต์หรือเปลี่ยนอุปกรณ์จะสูญเสีย UID เดิม (ต้องมี Teacher Restore ในเวอร์ชันถัดไป)
- Application Check: หากเปิด App Check Enforcement ฝั่ง Functions ต้องเปิด SDK App Check ฝั่งเว็บด้วย มิฉะนั้นคำขออาจถูกปฏิเสธ

## 7. งบประมาณและข้อจำกัด

- GitHub Pages: เว็บไซต์ Static ตามโควตาบัญชี
- Firebase Auth: Google/Anonymous ตามแผนและโควตา
- RTDB: มีโควตาพื้นที่เก็บและการส่งข้อมูลตามแผน
- Cloud Functions Gen 2: ต้อง Blaze, อาจมีค่าใช้จ่าย Cloud Run/Functions/Networking ตามการใช้งาน
- Google Apps Script: ยังไม่เชื่อมใน Release นี้ (ส่ง CSV → Sheets ด้วยมือได้)
- ไม่ควรอ้างว่ารองรับ 40 เครื่องพร้อมกันจนกว่าจะทดสอบบนโครงข่ายและ Firebase Project จริง

## 8. ปัญหาที่พบบ่อย

- Login popup ไม่แสดง: ตรวจ Authorized Domains และ Browser popup settings
- Join Room ไม่สำเร็จ: ตรวจ Functions deployed, Auth Anonymous, Project ID, Region, Room Code
- Permission denied: ตรวจ Database Rules และ Teacher UID/Membership
- App Check unauthorized: ตรวจ Site Key และการบังคับใช้ฝั่ง Functions
- นักเรียน Refresh แล้วเข้าไม่ได้: ตรวจว่าใช้เบราว์เซอร์และข้อมูลเว็บไซต์เดิม
- เกมติดที่ Final: ครูต้องกรอกชื่อผลงาน คำอธิบาย และ Rubric ครบทุกด้าน
