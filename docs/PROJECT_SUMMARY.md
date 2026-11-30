# สรุปโปรเจกต์ PaiVate (ไปเวท) — v1.1.0

> **อัปเดตล่าสุด:** 1 ธันวาคม 2026 (00:26 น.)  
> **GitHub Repository:** https://github.com/noteratcha/PaiVate (`main`)  
> **หน้าเว็บดาวน์โหลด `.apk` & `.ipa` (Vercel):** https://paivate.vercel.app (`/privacy` · `/terms`)  
> **App ID (iOS & Android):** `com.noteratcha.paivate` (`v1.1.0` · Android `versionCode 2` · iOS `buildNumber 2`)  
> **ตำแหน่งโค้ดหลัก (Source of Truth):** `e:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate`  
> **แคชสำหรับ Build & `node_modules` (ห้ามแก้โค้ดในนี้):** `%LOCALAPPDATA%\PaiVate\build`  
> **สถานะการตรวจสอบ:** `npx tsc --noEmit` ผ่าน (**0 errors**) · `npm test` ผ่าน (**21/21 tests**) · `expo-doctor` ผ่าน (**20/20 checks**)

---

## 1. แนวคิดและเทคโนโลยีหลัก
- **ชื่อแอป:** **PaiVate (ไปเวท)** — เล่นคำไทย-อังกฤษ **ไป** (ออกเดินทาง) + **Private** (ความเป็นส่วนตัว) พ้องเสียง **ไปเว็บ**
- **Tech Stack:** React Native `0.88.1` + Expo SDK `~58.1.0` + React `19.3.0` + TypeScript `~6.0.3` (`strict: true`, zero `any`)
- **ระบบสี (60-30-10):**
  - **Normal Light / Dark:** พื้นหลังกลางสะอาดตา + Accent เขียวมรกต `#22C55E`
  - **Private Mode:** Deep Slate `#0F172A` / `#1E293B` + Accent ม่วง `#8B5CF6`
- **รองรับ 3 ภาษา:** ไทย (ค่าเริ่มต้น), อังกฤษ และ **จีนตัวย่อ (`zh` · 中文)** ครบทั้งแอป + Google Maps Prompt + Apple CarPlay (`src/i18n/translations.ts` ตรวจความครบถ้วนทุกคีย์ทั้ง 3 ภาษาด้วย unit test)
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

### Split Screen Pro (เลือก 2 เว็บแอปอิสระในจอเดียว)
- **เลือกเปลี่ยนแอปจอ 1 และจอ 2 ได้อิสระ (`SplitAppPickerModal`):** แตะปุ่มตาราง `LayoutGrid` ที่แถบลอยจอ 1, แถบล่างจอ 2 หรือเมนู `☰` เพื่อสลับเว็บแอปได้ทั้งจอ 1 และจอ 2 จาก Speed Dial, บุ๊กมาร์ก หรือพิมพ์ URL/คำค้นหาเอง (จอ 1 รองรับ Ad Block, Auto-Unmute, Background Audio, Contained Fullscreen, ปุ่มย้อนกลับ และแยก Incognito ในโหมดส่วนตัวเต็มรูปแบบ)
- **แบ่ง 2 จอ + ลากปรับขนาดได้:** `SplitMapsPane` (จอ 1 ค่าเริ่มต้น Google Maps เปลี่ยนเว็บได้อิสระ) คู่กับแท็บเว็บ (จอ 2) พร้อม `SplitDivider` ลากปรับสัดส่วน 25%–75% และปุ่มสลับฝั่ง/รีโหลด/ปิดแบบ Floating Pill
- **Contained Fullscreen (แก้จบ BUG-007/009/016):** กดขยายเต็มจอวิดีโอ YouTube แล้วเต็มเฉพาะฝั่งวิดีโอไม่ทับอีกฝั่ง (ใช้ได้ทั้งจอ 1 และจอ 2) มีปุ่ม `✕` ซ่อนอัตโนมัติใน 3 วิ และไม่ทำให้เสียงหาย
- **Auto-Unmute & Background Audio (`src/utils/mediaHelper.ts`):** เปิดเสียงตั้งแต่เริ่มเล่นวิดีโอ (กัน YouTube muted-autoplay) + เล่นเสียงต่อได้เมื่อพับจอ/ล็อกจอ และรองรับ AirPlay / PiP
- **Maps Stay-in-App + Android `intent://` Smart Guard (`src/utils/mapsHelper.ts`):** ซ่อนป๊อปอัป "อัปเกรดเป็นแอป Google Maps" + ซ่อนปุ่ม "เปิดแอป" ด้านบน, แกะ `S.browser_fallback_url` ของ Android ให้ดูเส้นทางลื่นขึ้นไม่ขึ้นแจ้งเตือนถี่ และตอนกดปุ่ม Start มีปุ่มเลือก **อยู่ใน 2 จอต่อ** หรือ **เปิดแอป Google Maps** (มีเสียงนำทาง) ได้ทันที (ทำงานเหมือนกันทั้งจอ 1 และจอ 2)
- **PaiVate VIP & โควต้าฟรี 1 ชม./วัน (เฟส 1 เสร็จแล้ว — พร้อมเชื่อม Google Play Billing + RevenueCat ในเฟส 2):**
  - แพ็กเกจ 4 ระดับใน `src/utils/premium.ts`: **รายสัปดาห์ ฿79 · รายเดือน ฿199 · รายปี ฿299 · ตลอดชีพ ฿399** (Product IDs พร้อมสำหรับ Google Play Console)
  - ระบบจับเวลา 1 ชม./วัน (`src/utils/dailyQuota.ts` + `useDailyQuotaTimer.ts`): นับเฉพาะเวลาเปิดหน้าจอจริง, เตือนตอนเหลือ 5 นาที, ป้องกันหมุนนาฬิกาเครื่องถอยหลัง + ซิงก์เวลาจากเซิร์ฟเวอร์, เก็บเข้ารหัสใน Keystore/Keychain (`expo-secure-store`)
  - หน้า **`PaywallModal.tsx`** 4 แพ็กเกจพร้อมนับถอยหลังรีเซ็ตเที่ยงคืน + การ์ด VIP และปุ่ม Sandbox ทดสอบใน `SettingsScreen.tsx` + หน้า `/privacy` และ `/terms` ออนไลน์แล้วที่ https://paivate.vercel.app (`PAYWALL_ENABLED = false` จนกว่าจะเปิดขายจริง)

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

## 3. ช่องทางติดตั้งบน Android / iPhone & เว็บดาวน์โหลด (ฟรี 0 บาท)
- **Android (Standalone `.apk` — ไม่มีวันหมดอายุ):**
  - **ติดตั้งจริงสำเร็จแล้วบน `TCL 60R 5G (T519H, Android 15)`** ผ่าน Wireless ADB (`com.noteratcha.paivate`)
  - **GitHub Actions บิลด์ `.apk` ฟรี:** `.github/workflows/build-android-apk.yml` (`runs-on: ubuntu-latest`, JDK 21, `arm64-v8a,armeabi-v7a`, รัน `tsc --noEmit` + `npm test` อัตโนมัติ)
  - **โหลด `.apk` โดยตรง (1 แตะบนมือถือ Android / AION V AI Box):** https://paivate.vercel.app/downloads/PaiVate-v1.0.0-android.apk
- **iPhone (Standalone `.ipa` — ฟรี 0 บาทผ่าน iLoader / SideStore):**
  - **ติดตั้งจริงสำเร็จแล้วบน `iPhone's Ratchawut` (iOS 27.2.1)** ผ่าน **iLoader** (ลงไดรเวอร์ `Apple Mobile Device Service` บน Windows เรียบร้อยแล้ว)
  - **GitHub Actions บิลด์ `.ipa` ฟรี:** `.github/workflows/build-ios-ipa.yml` (`runs-on: macos-26`, `PAIVATE_SIDELOAD=1`, รัน `tsc --noEmit` + `npm test` อัตโนมัติ)
  - **โหลด `.ipa` โดยตรง:** https://paivate.vercel.app/downloads/PaiVate-v1.0.0-unsigned.ipa
  - **SideStore Source Feed:** https://paivate.vercel.app/source.json
- **หน้าเว็บดาวน์โหลดรวม 2 แพลตฟอร์ม (Vercel):** https://paivate.vercel.app
  - อัปเดตเว็บเมื่อออก `.apk` / `.ipa` ใหม่: `.\scripts\deploy-download-site.ps1` (อ่านจาก `%LOCALAPPDATA%\PaiVate\releases\` หรือส่ง `-IpaPath` / `-ApkPath`)

---

## 4. สถานะสิ่งที่รอทำในอนาคต (Backlog)
- **ทดสอบฟีเจอร์เชิงลึกบน Android จริง (TCL 60R 5G & AION V AI Box):**
  - ปุ่ม Back / ปัดขอบจอย้อนกลับ, Split Screen (YouTube + Google Maps + GPS จุดสีฟ้า + Contained Fullscreen), Find-in-Page, Site Info และ Quick Burn
- **อัปเดต iOS `.ipa` Build #3 ขึ้น Vercel (ถ้าต้องการไอคอน PV ใหม่ + `com.noteratcha.paivate` บน iPhone ด้วย):**
  - ดาวน์โหลดอาร์ติแฟกต์ Build #3 จาก GitHub Actions แล้วรัน `.\scripts\deploy-download-site.ps1` พร้อมอัปเดต `bundleIdentifier` ใน `download-site/source.json`
- **ถ้าสมัคร Apple Developer Program (\$99/ปี) ในอนาคต:**
  - เปิด **TestFlight** ให้คนอื่นกดติดตั้งผ่านลิงก์ใน 10 วินาที (รองรับสูงสุด 10,000 คน ไม่ต้องต่อคอม)
  - ขอสิทธิ์ **CarPlay** ตามคู่มือ [CARPLAY_SETUP.md](./CARPLAY_SETUP.md) แล้วบิลด์ผ่าน `eas.json` (`preview` / `development` / `testflight`)
  - เปิดระบบ **PaiVate Pro** (In-App Purchase / RevenueCat)

---

## 5. คำสั่ง PowerShell ที่ใช้ประจำ (รันที่โฟลเดอร์ `PaiVate`)

```powershell
# ซิงก์โค้ด + ตรวจ TypeScript (0 errors)
.\scripts\sync-build.ps1 -Check

# รัน Unit Tests ทั้งหมด (Node 24, 12 tests)
npm test

# ตรวจสุขภาพโปรเจกต์ Expo (20/20 checks)
.\scripts\sync-build.ps1 -Doctor

# รันทดสอบผ่าน Expo Go บน Wi-Fi เดียวกัน
.\scripts\sync-build.ps1 -Start

# ลงแพ็กเกจใหม่แบบปลอดภัยกับ Google Drive
.\scripts\install-pkg.ps1 <package-name>

# อัปเดตไฟล์ .apk และ .ipa ขึ้นเว็บ https://paivate.vercel.app
.\scripts\deploy-download-site.ps1
```
