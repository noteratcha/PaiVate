# PaiVate — คู่มือกลับมาทำต่อทันทีหลัง Google Play ยืนยันตัวตนเสร็จ

> **อัปเดตล่าสุด:** 2026-12-10 20:54 ICT · **เวอร์ชันปัจจุบัน:** `v2026.1210.0842` (`versionCode 40` / `buildNumber 40`)  
> **สถานะปัจจุบัน:** ✅ **ส่งขึ้น Closed Testing (Alpha) เข้าสู่การตรวจสอบของ Google Play เรียบร้อยแล้ว!** (ทดสอบซื้อ VIP จริงผ่าน Google Play + RevenueCat สำเร็จ 100% · ผูก Google Group `paivate-testers@googlegroups.com` แล้ว · รอ Google รีวิว 1–3 วัน เพื่อเริ่มนับ 12+ ผู้ทดสอบ × 14 วันสู่ Production)
>
> 📘 **คู่มือต้นแบบสำหรับขายแอปตัวต่อไป:** [docs/PLAY_STORE_LAUNCH_PLAYBOOK.md](PLAY_STORE_LAUNCH_PLAYBOOK.md)

---

## 1. สิ่งที่ทำเสร็จแล้วทั้งหมด ✅

1. **ตัวแอปเวอร์ชันขายจริง (`v2026.1210.0842`, Build `#40`):**
   - โหมดจอรถแนวนอนแบบ CBrowser (แถบบนแถวเดียว, ปุ่ม Video Mode `▶`, ปุ่มขยายตัวอักษร `Aa`, ปุ่ม Fullscreen, โหมดมืด Frosted Glass)
   - ไอคอนแอปใหม่ **PV รถยนต์ EV (Concept A)** ครบทั้ง iOS / Android / Splash / Favicon / หน้าเว็บ
   - ไอคอนเวกเตอร์อ้างอิงของจริง 19 เว็บ (ทำงาน 100% Offline) + ภาษาเริ่มต้นอังกฤษ (`en` · สลับ `th` / `zh` ได้)
   - ฟีเจอร์ป้องกันหน้าจอดับ (`Keep Screen Awake` เปิดเป็นค่าเริ่มต้น)
   - เล่นวิดีโอต่อเนื่องบนจอรถ (`distractionOptimized="true"` **เฉพาะ `.apk` Sideload** · ตัดออกอัตโนมัติใน `.aab` Play Store)
   - **ตัดฟังก์ชันทดสอบ (Sandbox) ออกทั้งหมดแล้ว** (`PAYWALL_ENABLED = true`, โควต้าฟรี 1 ชม./วัน, VIP รายเดือน **`$3` USD** / ตลอดชีพ **`$10` USD**, ใช้ได้ทีละ 1 เครื่อง)
   - แก้บั๊ก QA ครบทั้งหมด (`BUG-037`, `BUG-038`, `BUG-039`, `BUG-040`) · `tsc --noEmit` 0 errors · `npm test` 28/28 ผ่าน · Firebase Test Lab `Pixel 5` 0 crashes
2. **Upload Keystore & GitHub Secrets (ครบ 5/5 ตัวแล้ว ✅):**
   - `PAIVATE_UPLOAD_KEYSTORE_BASE64`
   - `PAIVATE_UPLOAD_STORE_PASSWORD`
   - `PAIVATE_UPLOAD_KEY_ALIAS` (`paivate-upload`)
   - `PAIVATE_UPLOAD_KEY_PASSWORD`
   - `REVENUECAT_ANDROID_KEY` (`goog_...`)
3. **RevenueCat (`https://app.revenuecat.com`):**
   - สร้างโปรเจกต์ `PaiVate` + ยืนยันอีเมลแล้ว
   - เพิ่มแอป Google Play (`com.noteratcha.paivate`) แล้ว
   - ตั้งค่า **Restore behavior = `Transfer to new App User ID`** (ใช้ได้ทีละ 1 เครื่อง) แล้ว
   - คัดลอก Public Android SDK Key (`goog_...`) ใส่ GitHub Secrets แล้ว
4. **Build ครบทั้ง 3 แพลตฟอร์ม (`v2026.1210.0842`, Build `#40`) & Deploy เว็บแล้ว ✅:**
   - เว็บดาวน์โหลดออนไลน์: https://paivate.vercel.app (Android `.apk` `45.4 MB` + iOS `.ipa` `16.4 MB` + SideStore `/source.json` + `/privacy` + `/terms`)
5. **เตรียมชุดภาพและข้อความหน้าร้าน Google Play ครบแล้ว ✅**

---

## 2. ตำแหน่งไฟล์สำคัญทั้งหมด (พร้อมหยิบอัปโหลดทันที)

| รายการ | ตำแหน่งไฟล์บนเครื่อง | หมายเหตุ |
|---|---|---|
| **ไฟล์ `.aab` สำหรับ Google Play Store** | `C:\Users\AomNote\AppData\Local\PaiVate\releases\PaiVate-v2026.1210.0842-store.aab` | `60.42 MB` · เซ็น Upload Key ถาวร · มีสิทธิ์ `BILLING` · ไม่มี `distractionOptimized` |
| **ไฟล์ `.apk` (Android / จอรถ AION V)** | `C:\Users\AomNote\AppData\Local\PaiVate\releases\PaiVate-v2026.1210.0842-android.apk` | `45.4 MB` · มี `distractionOptimized="true"` · ออนไลน์บน `paivate.vercel.app` |
| **ไฟล์ `.ipa` (iOS / SideStore)** | `C:\Users\AomNote\AppData\Local\PaiVate\releases\PaiVate-v2026.1210.0842-unsigned.ipa` | `16.4 MB` · ออนไลน์บน `paivate.vercel.app` |
| **Upload Keystore (ห้ามลบ! สำรองไว้ 2 ที่)** | `C:\Users\AomNote\AppData\Local\PaiVate\keystore\paivate-upload.jks` + `paivate-upload-credentials.txt` | ใช้เซ็นอัปเดตแอปขึ้น Google Play ตลอดไป |
| **App Icon หน้าร้าน (`512×512`)** | `e:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate\download-site\icon.png` | PNG 512×512 |
| **Feature Graphic (`1024×500`)** | `e:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate\assets\store\feature-graphic-1024x500.png` | 24-bit RGB PNG ปลอดโลโก้บุคคลที่สาม |
| **Phone Screenshots (`1080×1920`, 4 ภาพ)** | `e:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate\assets\store\phone-1-home.png` ถึง `phone-4-tabs.png` | ปลอดโลโก้บุคคลที่สาม |
| **Tablet/Car Screenshots (`1920×1080`, 2 ภาพ)** | `e:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate\assets\store\tablet-1-car-dashboard.png` และ `tablet-2-fullscreen.png` | สำหรับช่อง Tablet 7"/10" |
| **ข้อความหน้าร้าน 3 ภาษา (ชื่อ/คำอธิบาย)** | `e:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate\docs\STORE_LISTING.md` | ก๊อปวางได้เลย ตรวจจำนวนตัวอักษรแล้ว |
| **คำตอบ Data Safety / Reviewer Notes** | `e:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate\docs\STORE_SUBMISSION.md` | พร้อมตอบแบบสอบถาม Google Play |
| **ลิงก์ Privacy & Terms (ใส่ใน Play Console)** | `https://paivate.vercel.app/privacy` · `https://paivate.vercel.app/terms` | ออนไลน์แล้ว ตรงราคา `$3` / `$10` |

---

## 3. ขั้นตอนที่ต้องทำต่อทันทีเมื่อ Google อนุมัติบัญชี ⏭️

### ขั้น A: ยืนยันเบอร์โทร & สร้างแอปใน Google Play Console
1. เปิด https://play.google.com/console/u/0/developers/6072098336849922681/home
2. กด **`ดูรายละเอียด →`** ที่หัวข้อ **ยืนยันหมายเลขโทรศัพท์ของคุณ** เพื่อยืนยันเบอร์ให้เสร็จสมบูรณ์
3. กด **สร้างแอป (Create app)**:
   - ชื่อแอป: **`PaiVate: Private Browser`**
   - ภาษาเริ่มต้น: **English (US)** (หรือไทย แล้วเพิ่มอีก 2 ภาษาจาก `docs/STORE_LISTING.md`)
   - ประเภท: **App** · **Free** (มีการซื้อในแอป)

### ขั้น B: อัปโหลด `.aab` แรกเข้า Internal Testing (เพื่อปลดล็อกเมนูสร้างสินค้า)
4. ไปที่ **Test and release → Testing → Internal testing → Create new release**
5. อัปโหลดไฟล์: `C:\Users\AomNote\AppData\Local\PaiVate\releases\PaiVate-v2026.1210.0842-store.aab`
6. ใส่ Gmail ของคุณในรายชื่อผู้ทดสอบ (Testers) และกดบันทึก/เผยแพร่ Internal testing

### ขั้น C: สร้างสินค้า VIP ใน Google Play Console
7. ไปที่ **Monetize with Play → Products**:
   - **Subscriptions → Create subscription:**
     - Product ID: `paivate_vip`
     - Base plan ID: `monthly-base` · รอบบิล **Monthly (1 เดือน)** · ต่ออายุอัตโนมัติ · ราคา **`$3` USD** → กด **Activate**
   - **In-app products → Create product:**
     - Product ID: `paivate_vip_lifetime` · ราคา **`$10` USD** (จ่ายครั้งเดียว) → กด **Activate**
8. ไปที่ **Settings → License testing** → ใส่ Gmail ของคุณ (ไว้ซื้อทดสอบฟรีไม่เสียเงินจริง)

### ขั้น D: เชื่อม Google Play ↔ RevenueCat (ให้ตรวจใบเสร็จอัตโนมัติ)
9. สร้าง **Service Account JSON** ใน Google Cloud / Play Console ตามคู่มือ RevenueCat (ให้สิทธิ์ View financial data + Manage orders & subscriptions) แล้วนำไฟล์ `.json` ไปอัปโหลดใน **RevenueCat → Apps → PaiVate (Google Play)**
10. ใน **RevenueCat → Product catalog**:
    - **Entitlements:** สร้าง `vip`
    - **Products:** นำเข้า `paivate_vip:monthly-base` และ `paivate_vip_lifetime` แล้วผูกทั้งสองเข้ากับ Entitlement `vip`
    - **Offerings:** สร้าง Offering `default` (ตั้งเป็น Current) เพิ่ม package **Monthly** (`paivate_vip:monthly-base`) และ **Lifetime** (`paivate_vip_lifetime`)

### ขั้น E: กรอกข้อมูลหน้าร้าน + ทดสอบซื้อจริง + ส่ง Closed Testing 14 วัน
11. อัปโหลด **Icon (`512×512`)**, **Feature Graphic (`1024×500`)**, **Screenshots (6 ภาพ)** จากตารางข้อ 2 และวางข้อความจาก `docs/STORE_LISTING.md` + ตอบแบบสอบถามจาก `docs/STORE_SUBMISSION.md`
12. โหลดแอปจากลิงก์ **Internal testing** ลงเครื่อง **TCL 60R 5G** แล้วทดสอบซื้อ `$3` / `$10` (ไม่เสียเงินจริงด้วย License testing) + ทดสอบ **Restore Purchases**
13. เปิด **Closed testing** (บัญชีบุคคลต้องมีผู้ทดสอบอย่างน้อย 12 คน ต่อเนื่อง 14 วัน) → ครบแล้วกดขอสิทธิ์ **Production** เปิดขายจริงบน Google Play Store!
