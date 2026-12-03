# PaiVate — คู่มือส่งแอปขึ้น Google Play / App Store

> ใช้ตอนส่งแอปจริง (Phase 2 ขึ้นไป) · สร้าง 2026-12-03 หลังประเมินความเสี่ยงการตรวจแอป

## 1. ตรวจก่อนส่งทุกครั้ง

- [ ] ส่งเฉพาะไฟล์จาก workflow **Build Android Store Bundle (.aab)** (`EXPO_PUBLIC_PAIVATE_STORE_BUILD=1` → `PAYWALL_ENABLED = true`, เมนูทดสอบหายไป, สิทธิ์ Sandbox ใช้ไม่ได้ — BUG-029) · ห้ามส่ง `.apk` ทดสอบ · ขั้นตอนตั้งค่าดู [BILLING_SETUP.md](BILLING_SETUP.md)
- [ ] ต่อ RevenueCat แล้ว: ซื้อ / กู้คืน / ย้ายสิทธิ์ไปเครื่องใหม่ (ทีละ 1 เครื่อง) ทดสอบผ่าน License Testing
- [ ] ไม่มีโลโก้แบรนด์อื่นในแอป ไอคอนแอป ภาพหน้าจอ หรือคำอธิบายในร้าน (ทางลัดใช้ป้ายตัวอักษรเท่านั้น)
- [ ] คำอธิบายในร้าน**ไม่เอ่ยชื่อ** YouTube / Netflix / WeTV / iQIYI / Viu และไม่อ้างว่าดูหนังฟรี ข้ามโฆษณา หรือเล่นพื้นหลังได้
- [ ] ภาพหน้าจอใช้หน้าแรก / แท็บ / ตั้งค่า / เว็บของเราเอง (เช่น `paivate.vercel.app`) ไม่ใช้หน้าเว็บวิดีโอของบริษัทอื่น
- [ ] iOS: CarPlay ปิดอยู่ (`app.json` → `withCarPlay` → `"enabled": false`) จนกว่าจะทำ Phase 1 ของ `docs/CAR_PLATFORM_PLAN.md` เสร็จ
- [ ] iOS: `supportsTablet: false` (iPhone เท่านั้น — Apple ยังรันแอป iPhone บน iPad ในโหมดย่อ/ขยาย 2× ได้ ให้ลองเปิดบน iPad simulator หนึ่งรอบ) · ถ้าจะเปิดรองรับ iPad ต้องทดสอบเลย์เอาต์ iPad ก่อน
- [ ] หลังสร้าง `.ipa` ตรวจว่ามี `PrivacyInfo.xcprivacy` ในแอป (Expo สร้างให้) และครอบคลุม UserDefaults / file timestamp / system boot time
- [ ] หน้า `/privacy` และ `/terms` บน `paivate.vercel.app` เป็นเวอร์ชันล่าสุด (ราคา ฿99/฿199, ทีละ 1 เครื่อง)

## 2. เรทอายุ

| ร้าน | คำตอบที่ต้องเลือก |
|---|---|
| App Store | **Unrestricted Web Access = Yes** → แอปจะได้เรท 18+ (เป็นปกติของเบราว์เซอร์) |
| Google Play (IARC) | หมวด *Utility, Productivity, Communication, or Other* → ตอบว่า **ผู้ใช้เข้าเว็บไซต์ได้อิสระ (unrestricted internet access)** |

## 3. Google Play — Data safety

| ข้อมูล | เก็บ? | เหตุผล |
|---|---|---|
| ประวัติการท่องเว็บ / บุ๊กมาร์ก | ไม่เก็บ (อยู่ในเครื่องเท่านั้น) | — |
| ตำแหน่ง | ไม่เก็บ (ไม่ขอสิทธิ์) | — |
| ประวัติการซื้อ (Purchase history) | **เก็บ** — ผ่าน RevenueCat / Google Play | ยืนยันสิทธิ์ VIP · ไม่ใช้โฆษณา · ไม่ขาย |
| รหัสผู้ใช้ของแอป (App user ID แบบไม่ระบุตัวตน) | **เก็บ** — RevenueCat | ผูกการซื้อกับเครื่อง (ทีละ 1 เครื่อง) |
| ข้อมูลส่งแบบเข้ารหัส | ใช่ (HTTPS) | — |
| ผู้ใช้ขอลบข้อมูลได้ | ใช่ — ลบแอป / ติดต่อผ่านหน้า privacy | — |

ตอบ *Ads* = ไม่มีโฆษณา · *Account* = ไม่มีระบบบัญชี (จึงไม่ต้องมีหน้าลบบัญชี)

## 4. หมายเหตุถึงผู้ตรวจ (คัดลอกไปวางได้เลย)

ใช้ช่อง **App Review Information → Notes** (App Store) และ **App access / review notes** (Play Console)

```text
PaiVate is a general-purpose, privacy-focused web browser (WebKit / Android
System WebView). Users type any URL or search term in the address bar; the
home page shows plain shortcut tiles that users can add, edit or delete.
PaiVate is not affiliated with any website it can open and does not use
other companies' logos.

Free vs VIP:
- Free users can browse for 1 hour per day (resets at local midnight).
- VIP removes the daily limit. Plans: Yearly (auto-renewing subscription)
  and Lifetime (one-time purchase), sold only through the store's in-app
  purchase system. "Restore Purchases" is in Settings > VIP.
- One VIP purchase is active on one device at a time; restoring on a new
  device moves VIP there.

How to test:
1. Open the app, browse any site for a while, or open Settings > VIP to see
   the paywall. Use the sandbox / license-test account to buy.
2. Settings > VIP > Restore Purchases restores an existing purchase.

Background audio (iOS UIBackgroundModes: audio): lets audio that the user
started on a web page (e.g. a podcast or music site) keep playing when the
screen locks, like other browsers. PaiVate does not change the behaviour of
sites that pause their own media in the background.

No login is required. No location, contacts, camera or microphone access.
```

## 5. คำอธิบายในร้าน (ตัวอย่างที่ปลอดภัย)

> ข้อความเต็มทุกช่อง 3 ภาษา (ตรวจความยาวแล้ว) + รายการภาพหน้าจอ อยู่ใน [STORE_LISTING.md](STORE_LISTING.md)

- **ชื่อ:** PaiVate — Private Browser
- **คำโปรยสั้น (TH):** เบราว์เซอร์ส่วนตัว อ่านง่าย ไม่เก็บประวัติในโหมดส่วนตัว
- **คำโปรยสั้น (EN):** Simple, private, easy-to-read web browser
- เน้น: ตัวหนังสือใหญ่อ่านง่าย · โหมดส่วนตัว + Quick Burn · ล็อกแอปด้วย Face ID / ลายนิ้วมือ · ค้นหาในหน้าเว็บ · โหมดจอรถยนต์ · 3 ภาษา
