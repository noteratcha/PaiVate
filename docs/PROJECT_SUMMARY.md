# สรุปโปรเจกต์ PaiVate (ไปเวท) — v1.0.0

> **อัปเดตล่าสุด:** 29 พฤศจิกายน 2026 (14:06 น.)  
> **GitHub Repository:** https://github.com/noteratcha/PaiVate (`main` @ `814debf`)  
> **หน้าเว็บดาวน์โหลด `.ipa` & SideStore Source (Vercel):** https://paivate.vercel.app  
> **ตำแหน่งโค้ดหลัก (Source of Truth):** `e:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate`  
> **แคชสำหรับ Build & `node_modules` (ห้ามแก้โค้ดในนี้):** `%LOCALAPPDATA%\PaiVate\build`  
> **สถานะการตรวจสอบ:** `npx tsc --noEmit` ผ่าน (**0 errors**) · `npm test` ผ่าน (**11/11 tests**) · `expo-doctor` ผ่าน (**20/20 checks**)

---

## 1. แนวคิดและเทคโนโลยีหลัก
- **ชื่อแอป:** **PaiVate (ไปเวท)** — เล่นคำไทย-อังกฤษ **ไป** (ออกเดินทาง) + **Private** (ความเป็นส่วนตัว) พ้องเสียง **ไปเว็บ**
- **Tech Stack:** React Native `0.88.1` + Expo SDK `~58.1.0` + React `19.3.0` + TypeScript `~6.0.3` (`strict: true`, zero `any`)
- **ระบบสี (60-30-10):**
  - **Normal Light / Dark:** พื้นหลังกลางสะอาดตา + Accent เขียวมรกต `#22C55E`
  - **Private Mode:** Deep Slate `#0F172A` / `#1E293B` + Accent ม่วง `#8B5CF6`
- **รองรับ 2 ภาษา:** ไทย (ค่าเริ่มต้น) และ อังกฤษ (`src/i18n/translations.ts` ตรวจความครบถ้วนทุกคีย์ด้วย unit test)
- **แบรนด์ดิ้ง & ไอคอนจริง:** แทนที่ไอคอนเริ่มต้นของ Expo ครบทั้ง 6 ไฟล์ (`assets/icon.png`, `splash-icon.png`, `android-icon-*.png`, `favicon.png`) และ `download-site/icon.png` ด้วยไอคอน **PV** ทางการ (`scripts/generate-brand-assets.ps1`)

---

## 2. ฟีเจอร์ทั้งหมดที่ทำเสร็จแล้ว

### การท่องเว็บ & ประสบการณ์ใช้งาน
- **Smart Address Bar + Site Info Sheet:** แยก URL กับคำค้นหา (Google / DuckDuckGo), Progress Bar, ปุ่ม Desktop/Mobile, Auto-Hide ตอนเลื่อนลง และแตะไอคอนแม่กุญแจ/โล่/คำเตือนเพื่อเปิด **`SiteInfoModal`** ดูสถานะ HTTPS/HTTP, URL เต็ม และจำนวนโฆษณาที่บล็อก
- **Bottom Toolbar แสดงตลอดเวลา:** มีปุ่ม Split Screen, จำนวนแท็บ และเมนู `☰` (ย้อนกลับ/ไปหน้าใช้ปัดขอบจอ iOS, แชร์อยู่ในเมนู `☰`)
- **สลับแท็บไม่รีโหลดใหม่ (MRU Tab Pool):** เก็บ WebView ของแท็บที่ใช้งานล่าสุดไว้สูงสุด **4 แท็บ** (`src/utils/tabPool.ts`) จำตำแหน่งสกรอลล์ได้โดยไม่รีโหลดใหม่ *(เมื่อปิดแท็บหรือกด Quick Burn จะ unmount ทันที)*
- **ค้นหาในหน้าเว็บ (Find-in-Page):** เปิดจากเมนู `☰` (`FindInPageBar` + `findInPageHelper.ts`) ไฮไลต์คำที่พบ เลื่อนขึ้น/ลงทีละรายการ และล้างไฮไลต์สะอาดเมื่อปิด
- **Scroll-to-Top เมื่อเปิดแท็บ/แอปครั้งแรก:** (`src/utils/pageHelper.ts`) เลื่อนขึ้นบนสุดให้ตัวเล่น YouTube พร้อมใช้งานทันที และหยุดทันทีเมื่อผู้ใช้แตะจอ
- **Edge Cases ครบ:** ถามก่อนเปิดลิงก์แอปภายนอก (`tel:`, `mailto:`, `line://` ฯลฯ), ถามก่อนดาวน์โหลดไฟล์, หน้า Error Fallback + ปุ่มลองใหม่

### Split Screen Pro (YouTube + Google Maps ในจอเดียว)
- **แบ่ง 2 จอ + ลากปรับขนาดได้:** `SplitMapsPane` (Google Maps จอหลัก ไม่ปนประวัติ) คู่กับแท็บเว็บ (YouTube / เว็บอื่น) พร้อม `SplitDivider` ลากปรับสัดส่วน 25%–75% และปุ่มสลับฝั่ง/รีโหลด/ปิดแบบ Floating Pill
- **Contained Fullscreen (แก้จบ BUG-007/009/016):** กดขยายเต็มจอวิดีโอ YouTube แล้วเต็มเฉพาะฝั่งวิดีโอไม่ทับแผนที่ มีปุ่ม `✕` ซ่อนอัตโนมัติใน 3 วิ และไม่ทำให้เสียงหาย
- **Auto-Unmute & Background Audio (`src/utils/mediaHelper.ts`):** เปิดเสียงตั้งแต่เริ่มเล่นวิดีโอ (กัน YouTube muted-autoplay) + เล่นเสียงต่อได้เมื่อพับจอ/ล็อกจอ และรองรับ AirPlay / PiP
- **Maps Stay-in-App Guard (`src/utils/mapsHelper.ts`):** ซ่อนป๊อปอัป "อัปเกรดเป็นแอป Google Maps" และบล็อกการเด้งออกแอปเมื่อกดปุ่ม Start
- **PaiVate Pro Gating Ready:** เตรียมเลเยอร์ `src/utils/premium.ts` + `useSubscriptionStore.ts` (`PAYWALL_ENABLED = false` ยังเปิดใช้ฟรีทั้งหมด)

### ความเป็นส่วนตัว & ความปลอดภัย
- **แยกแท็บปกติ / แท็บส่วนตัว 100%:** แท็บส่วนตัวอยู่ใน RAM เท่านั้น, ไม่บันทึกประวัติ, WebView เปิด `incognito` เต็มรูปแบบ, ป้องกัน Event ค้างรั่วข้ามแท็บ (`BUG-014`)
- **Quick Burn:** ล้างแท็บส่วนตัวและแคชทั้งหมดใน 1 แตะพร้อม Haptics
- **Ad & Tracker Blocker:** กรองโดเมนโฆษณา/ตัวติดตาม + ซ่อนแบนเนอร์ด้วย CSS พร้อมตัวนับ
- **Face ID / Passcode App Lock + Privacy Blur:** ล็อกตั้งแต่เปิดแอปครั้งแรก (Cold Launch `BUG-013`) และเบลอหน้าจออัตโนมัติใน App Switcher

### การใช้งานในรถ & Apple CarPlay
- **AION V Car Screen Mode:** ขยายปุ่มและแถบควบคุมอัตโนมัติเมื่อเปิดบนจอแนวนอนกว้าง (`width >= 720 && width > height`) หรือสลับเองใน Settings
- **Native Apple CarPlay Integration (พร้อมรอ Apple Developer \$99/ปี):**
  - `plugins/withCarPlay.js` กำหนดหมวดสิทธิ์ CarPlay ได้ใน `app.json` (`com.apple.developer.carplay-audio`, `carplay-driving-task`, `carplay-navigation`) + รองรับ `UIApplicationSceneManifest` ครบ 2 Scene ของ Expo SDK 58 (`SceneDelegate` + `CarPlaySceneDelegate`)
  - `plugins/ios/CarPlaySceneDelegate.swift` + `PaiVateCarPlayBridge.m` + `src/hooks/useCarPlaySync.ts`: ซิงก์ **Speed Dial & Bookmarks** จาก Zustand ขึ้น CarPlay Template UI (`CPTabBarTemplate`, `CPListTemplate`, `CPNowPlayingTemplate` / `CPInformationTemplate`) และแตะเปิดลิงก์ผ่าน `paivate://` กลับเข้าแท็บปกติบน iPhone
  - โหมดบิลด์ฟรี (`PAIVATE_SIDELOAD=1`) จะถอดสิทธิ์ CarPlay อัตโนมัติเพื่อให้บัญชีฟรีเซ็นผ่านได้

---

## 3. ช่องทางติดตั้งบน iPhone & เว็บดาวน์โหลด (ค่าเริ่มต้นถาวรของเจ้าของโปรเจกต์)
- **ติดตั้งจริงสำเร็จแล้วบน `iPhone's Ratchawut` (iOS 27.2.1)** ด้วยไฟล์ `.ipa` ฟรี 0 บาทผ่าน **iLoader** (ลงไดรเวอร์ `Apple Mobile Device Service` บน Windows เรียบร้อยแล้ว)
- **GitHub Actions บิลด์ `.ipa` ฟรี:** `.github/workflows/build-ios-ipa.yml` (`runs-on: macos-26`, `PAIVATE_SIDELOAD=1`, รัน `tsc --noEmit` + `npm test` อัตโนมัติ)
- **หน้าเว็บดาวน์โหลด (Vercel):** https://paivate.vercel.app
  - โหลด `.ipa` โดยตรง: https://paivate.vercel.app/downloads/PaiVate-v1.0.0-unsigned.ipa
  - SideStore Source Feed: https://paivate.vercel.app/source.json
  - อัปเดตเว็บเมื่อออก `.ipa` ใหม่: `.\scripts\deploy-download-site.ps1 -IpaPath "<path-to-ipa>"`
- *(หมายเหตุ: ตัว `.ipa` ที่อยู่บน `https://paivate.vercel.app` และบน iPhone ตอนนี้เป็น Build #2 — เมื่อพัฒนาฟังก์ชันรอบถัดไปเสร็จ ค่อยกด **Run workflow** บน GitHub Actions ทีเดียวเพื่อให้ได้ **ไอคอน PV ใหม่ + ฟีเจอร์ใหม่วันนี้ทั้งหมด + ฟีเจอร์รอบถัดไป** ครบในตัวเดียว)*

---

## 4. สถานะสิ่งที่รอทำในอนาคต (Backlog)
- **ก่อนปล่อย `.ipa` รอบถัดไป (แนะนำ):**
  - เปลี่ยน `bundleIdentifier` ชั่วคราว `com.yourcompany.paivate` → ชื่อจริง (เช่น `com.noteratcha.paivate`)
  - ตัดสินใจว่าจะเก็บหรือถอด `expo-dev-client` ที่เพิ่มค้างไว้ใน `package.json` (ยังไม่ commit)
  - กด **Run workflow** บน GitHub Actions แล้วรัน `.\scripts\deploy-download-site.ps1` อัปเดต https://paivate.vercel.app
- **ถ้าสมัคร Apple Developer Program (\$99/ปี) ในอนาคต:**
  - เปิด **TestFlight** ให้คนอื่นกดติดตั้งผ่านลิงก์ใน 10 วินาที (รองรับสูงสุด 10,000 คน ไม่ต้องต่อคอม)
  - ขอสิทธิ์ **CarPlay** ตามคู่มือ [CARPLAY_SETUP.md](./CARPLAY_SETUP.md) แล้วบิลด์ผ่าน `eas.json` (`preview` / `development` / `testflight`)
  - เปิดระบบ **PaiVate Pro** (In-App Purchase / RevenueCat)
- **Android / AION V AI Box:** พักไว้ก่อนตามคำสั่งเจ้าของโปรเจกต์ (จะทำต่อเมื่อแจ้ง)

---

## 5. คำสั่ง PowerShell ที่ใช้ประจำ (รันที่โฟลเดอร์ `PaiVate`)

```powershell
# ซิงก์โค้ด + ตรวจ TypeScript (0 errors)
.\scripts\sync-build.ps1 -Check

# รัน Unit Tests ทั้งหมด (Node 24, 11 tests)
npm test

# ตรวจสุขภาพโปรเจกต์ Expo (20/20 checks)
.\scripts\sync-build.ps1 -Doctor

# รันทดสอบผ่าน Expo Go บน Wi-Fi เดียวกัน
.\scripts\sync-build.ps1 -Start

# ลงแพ็กเกจใหม่แบบปลอดภัยกับ Google Drive
.\scripts\install-pkg.ps1 <package-name>

# อัปเดตไฟล์ .ipa ขึ้นเว็บ https://paivate.vercel.app
.\scripts\deploy-download-site.ps1 -IpaPath "<path-to-new-ipa>"
```
