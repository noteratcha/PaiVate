# PaiVate — ตั้งค่าเวอร์ชันขายจริง (Google Play + RevenueCat)

> สถานะ 2026-12-04: โค้ดพร้อมแล้ว · เหลือขั้นตอนที่เจ้าของต้องทำในบัญชีของตัวเอง (ข้อ 1–5) แล้วกด Run workflow `.aab`

## ภาพรวม 2 แบบของแอป

| | เวอร์ชันทดสอบ (`.apk`) | เวอร์ชันขาย (`.aab`) |
|---|---|---|
| Workflow | `Build Android Release APK (Free)` | `Build Android Store Bundle (.aab for Google Play)` |
| `EXPO_PUBLIC_PAIVATE_STORE_BUILD` | ไม่ตั้ง → `PAYWALL_ENABLED = false` | `1` → `PAYWALL_ENABLED = true` |
| การซื้อ | Sandbox ฟรีในเครื่อง | Google Play จริงผ่าน RevenueCat |
| จำกัดวันละ 1 ชม. | เฉพาะเมื่อเปิดสวิตช์ทดสอบ | บังคับกับผู้ใช้ฟรี |
| เมนูทดสอบ VIP | แสดง | ไม่มี |
| ลายเซ็น | debug key | upload key ถาวร (`plugins/withReleaseSigning.js`) |

## 1. Upload key (ทำแล้ว ✅ — ต้องสำรองไฟล์)

สร้างแล้วด้วย `.\scripts\create-upload-keystore.ps1` ที่ `%LOCALAPPDATA%\PaiVate\keystore\`:
- `paivate-upload.jks` + `paivate-upload-credentials.txt` → **สำรองไว้ 2 ที่** (เช่น USB + ที่เก็บรหัสผ่าน) ห้ามใส่ใน git หรือ Google Drive สาธารณะ
- ถ้าหาย: Play App Signing ให้ขอเปลี่ยน upload key ได้ แต่ต้องติดต่อ Google และรอ

## 2. GitHub Secrets

GitHub → repo `PaiVate` → **Settings → Secrets and variables → Actions → New repository secret**

| ชื่อ | ค่า |
|---|---|
| `PAIVATE_UPLOAD_KEYSTORE_BASE64` | ข้อความทั้งหมดใน `paivate-upload.base64.txt` |
| `PAIVATE_UPLOAD_STORE_PASSWORD` | จาก `paivate-upload-credentials.txt` |
| `PAIVATE_UPLOAD_KEY_ALIAS` | `paivate-upload` |
| `PAIVATE_UPLOAD_KEY_PASSWORD` | จาก `paivate-upload-credentials.txt` |
| `REVENUECAT_ANDROID_KEY` | Public SDK key ของ RevenueCat (ขึ้นต้นด้วย `goog_`) — ได้จากข้อ 4 |

Workflow `.aab` จะหยุดพร้อมบอกชื่อที่ขาดถ้าตั้งไม่ครบ

## 3. Google Play Console

1. สมัคร https://play.google.com/console ($25 ครั้งเดียว) · ยืนยันตัวตน · ตั้งค่าบัญชีรับเงิน (Payments profile)
2. สร้างแอป: ชื่อ `PaiVate: Private Browser`, ภาษาเริ่มต้น ไทย, ประเภท App, ฟรี (มีการซื้อในแอป)
3. สร้าง `.aab` แรก (Run workflow) แล้วอัปโหลดเข้า **Testing → Internal testing** — ต้องมี build ที่มีสิทธิ์ `BILLING` ก่อน จึงจะสร้างสินค้าได้
4. **Monetize → Products**
   - **Subscriptions:** Product ID `paivate_vip` → Base plan ID `monthly-base`, ต่ออายุอัตโนมัติ, 1 เดือน, ราคา $3 USD
   - **In-app products:** Product ID `paivate_vip_lifetime`, ราคา $10 USD → Activate
5. **Setup → API access**: สร้าง Service account ตามคู่มือ RevenueCat ("Google Play service credentials") แล้วให้สิทธิ์ดูการเงิน/จัดการคำสั่งซื้อ
6. **Setup → License testing**: ใส่ Gmail ของคุณ (และผู้ทดสอบ) → ซื้อทดสอบได้ไม่เสียเงินจริง

## 4. RevenueCat (https://app.revenuecat.com — ฟรีจนรายได้ถึงเกณฑ์)

1. สร้าง Project `PaiVate` → เพิ่มแอป **Google Play**, package `com.noteratcha.paivate`, อัปโหลดไฟล์ JSON ของ Service account จากข้อ 3.5
2. **Entitlements** → สร้าง `vip`
3. **Products** → นำเข้า `paivate_vip:monthly-base` และ `paivate_vip_lifetime` → ผูกทั้งสองกับ entitlement `vip`
4. **Offerings** → offering `default` (ตั้งเป็น Current) → package **Monthly** = `paivate_vip:monthly-base`, package **Lifetime** = `paivate_vip_lifetime`
5. **Project settings → Restore behavior = "Transfer to new App User ID"** ← ทำให้ใช้ได้ **ทีละ 1 เครื่อง**
6. **API keys** → คัดลอก Public Android SDK key (`goog_…`) ไปใส่ secret `REVENUECAT_ANDROID_KEY`

## 5. ทดสอบก่อนเผยแพร่

- [ ] Run workflow `.aab` → อัปโหลดเข้า Internal testing → ติดตั้งจาก Play Store (ลิงก์ผู้ทดสอบ)
- [ ] ซื้อรายปี (บัญชี License testing — รอบต่ออายุทดสอบเร็ว) → VIP ปลดล็อก
- [ ] ลบแอป ติดตั้งใหม่ → **กู้คืนการซื้อ** → VIP กลับมา
- [ ] เครื่อง A ซื้อ → เครื่อง B (บัญชี Google เดียวกัน) กดกู้คืน → B เป็น VIP, A เปิดแอปใหม่ (ออนไลน์) แล้วเป็นผู้ใช้ฟรี
- [ ] ปิดเน็ต 4 วันบนเครื่องที่เป็น VIP → กลายเป็นผู้ใช้ฟรีจนกว่าจะออนไลน์ (offline grace 3 วัน)
- [ ] คืนเงินใน Play Console → VIP หายในการเช็กครั้งถัดไป
- [ ] Closed testing: ผู้ทดสอบ 12 คน 14 วันติดต่อกัน (บังคับสำหรับบัญชีส่วนบุคคลใหม่) → ขอสิทธิ์ Production

## ทางเทคนิค (สำหรับ AI / นักพัฒนา)

- `src/utils/premium.ts`: `PAYWALL_ENABLED` อ่านจาก `EXPO_PUBLIC_PAIVATE_STORE_BUILD` ตอน bundle · `entitlementFromStore()` แปลง entitlement `vip` ของ RevenueCat · `isEntitlementActive(…, storeBuild)` ไม่ยอมรับ sandbox และต้องเช็กกับร้านภายใน `OFFLINE_GRACE_MS` (3 วัน)
- `src/services/revenueCat.ts`: configure แบบไม่ล็อกอิน (anonymous App User ID ต่อการติดตั้ง), หา package จาก `storeProductId`, ซื้อ / กู้คืน / ดึงสถานะ
- `src/services/billingService.ts`: store build → ใช้ RevenueCat และ sync ตอนเปิดแอป + กลับเข้าแอป
- `plugins/withReleaseSigning.js`: เซ็น release ด้วย upload key เมื่อมี env `PAIVATE_UPLOAD_STORE_FILE` เท่านั้น
- iOS (ภายหลัง): ต้องมี Apple Developer Program, สินค้าใน App Store Connect ชื่อเดียวกัน, `EXPO_PUBLIC_REVENUECAT_IOS_KEY`
