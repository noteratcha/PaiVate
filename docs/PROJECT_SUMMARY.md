# สรุปโปรเจกต์ PaiVate (ไปเวท) — v1.0.0

> **อัปเดตล่าสุด:** 28 พฤศจิกายน 2026  
> **ตำแหน่งโค้ดหลัก (Source of Truth):** `e:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate`  
> **แคชสำหรับ Build & `node_modules` (ห้ามแก้โค้ดในนี้):** `%LOCALAPPDATA%\PaiVate\build`  
> **สถานะการตรวจสอบ:** `npx tsc --noEmit` ผ่าน (**0 errors**) · `npx expo-doctor` ผ่าน (**20/20 checks**)

---

## 1. แนวคิดและเทคโนโลยีหลัก
- **ชื่อแอป:** **PaiVate (ไปเวท)** — เล่นคำไทย-อังกฤษ **ไป** (ออกเดินทาง) + **Private** (ความเป็นส่วนตัว) พ้องเสียง **ไปเว็บ**
- **Tech Stack:** React Native `0.88.1` + Expo SDK `~58.1.0` + React `19.3.0` + TypeScript `~6.0.3` (`strict: true`, zero `any`)
- **เครื่องมือหลัก:** `react-native-webview`, `zustand`, `@react-native-async-storage/async-storage`, `expo-local-authentication`, `expo-haptics`, `expo-blur`, `react-native-reanimated`, `react-native-worklets`, `lucide-react-native`
- **ระบบสี (60-30-10):**
  - **Normal Light:** `#F8FAFC` / `#FFFFFF` / Accent เขียว `#22C55E`
  - **Normal Dark:** `#09090B` / `#18181B` / Accent เขียว `#22C55E`
  - **Private Mode:** Deep Slate `#0F172A` / `#1E293B` / Accent ม่วง `#8B5CF6`
- **รองรับ 2 ภาษา:** ไทย (ค่าเริ่มต้น) และ อังกฤษ สลับได้ทันทีในหน้าตั้งค่า

---

## 2. ฟีเจอร์ทั้งหมดที่ทำเสร็จแล้ว

### การท่องเว็บ & โหมดเต็มจอ
- **Smart Address Bar:** แยก URL กับคำค้นหาอัตโนมัติ (เลือก Google / DuckDuckGo), ไอคอนแม่กุญแจ HTTPS, แถบ Progress, ปุ่มสลับ Mobile ↔ Desktop Site (iOS Safari / macOS Safari)
- **Full-Screen Auto-Hide:** เลื่อนลงซ่อนแถบด้านบน-ล่างอัตโนมัติ เลื่อนขึ้นแสดงกลับมานุ่มนวล
- **Edge Cases ครบ:** ถามยืนยันก่อนเปิดลิงก์แอปนอก (`tel:`, `mailto:`, `line://`, `whatsapp:` ฯลฯ), ถามก่อนดาวน์โหลดไฟล์ (`.pdf`, `.zip`, `.mp4` ฯลฯ), หน้า Error Fallback + ปุ่มลองใหม่เมื่อเน็ตหลุดหรือ HTTP 5xx

### หลายแท็บ & ความเป็นส่วนตัว
- **แยกแท็บปกติ / แท็บส่วนตัวเด็ดขาด:** แท็บส่วนตัวอยู่ใน RAM เท่านั้น (ไม่ลงดิสก์), ไม่บันทึกประวัติ, ใช้ `incognito` (ไม่เก็บแคช/คุกกี้/DOM storage)
- **Tab Switcher + Quick Burn:** แสดงการ์ดแท็บ 2 คอลัมน์ (และขยายเป็น 3 คอลัมน์ในโหมดจอรถ) พร้อมปุ่ม **ลบข้อมูลด่วน (Quick Burn)** ล้างแท็บส่วนตัวและแคชทันทีพร้อมสั่น (Haptics)
- **Ad & Tracker Blocker:** กรองโดเมนโฆษณา/ตัวติดตามกว่า 40 โดเมน + ฉีด CSS ซ่อนแบนเนอร์ พร้อมตัวนับจำนวนที่บล็อก
- **App Lock (Face ID / Passcode)** และ **App Switcher Privacy Blur** (เบลอหน้าจออัตโนมัติเมื่อสลับแอป)

### หน้าแรก, บุ๊กมาร์ก, ประวัติ, ตั้งค่า
- **Speed Dial:** โลโก้ `PV`, ช่องค้นหา, กริดทางลัดพร้อม favicon เพิ่ม/แก้ไข/ลบได้
- **Bookmarks:** สร้างโฟลเดอร์, กรองตามโฟลเดอร์, เพิ่ม/แก้ไข/ลบ
- **History:** เก็บสูงสุด 500 รายการ (เฉพาะแท็บปกติ), ค้นหาได้, ลบทีละรายการหรือล้างทั้งหมด
- **Settings:** สลับภาษา, ธีม, Search Engine, Ad Blocker, Face ID, Privacy Blur, Background Audio & AirPlay, Car Screen Mode และแสดงเวอร์ชัน `v1.0.0`

### การใช้งานในรถยนต์ (AION V & CarPlay)
- **AION V Car Screen Mode (Landscape / ปุ่มใหญ่):**
  - เปิดอัตโนมัติเมื่อใช้บนจอแนวนอนขนาดใหญ่ (`width >= 720 && width > height` เช่น จอ 14.6" ของ AION V) หรือเปิด/ปิดเองได้ใน **ตั้งค่า → สื่อและ CarPlay**
  - ขยายความสูงแถบ URL, ปุ่มกด Toolbar (`68x54`), ปุ่มทางลัด Speed Dial (`74x74`) และปรับ Tab Switcher เป็น 3 คอลัมน์
- **Background Audio & AirPlay Media:** ตั้งค่า `UIBackgroundModes: ["audio"]`, เปิด `allowsAirPlayForMediaPlayback` / `allowsPictureInPictureMediaPlayback` และฉีด `src/utils/mediaHelper.ts` ป้องกันเว็บหยุดเสียงเมื่อพับจอ
- **Android `.apk` ฟรี:** ตั้งค่า `eas.json` (`buildType: "apk"` ในโปรไฟล์ `preview` / `development`) พร้อมสคริปต์ `scripts/build-apk.ps1`
- **Native iOS CarPlay Audio Plugin (เตรียมพร้อมไว้แล้ว):** `plugins/withCarPlay.js` + `plugins/ios/CarPlaySceneDelegate.swift` + คู่มือ `docs/CARPLAY_SETUP.md` (กรณีต้องการสมัคร Apple Developer \$99/ปี และขอสิทธิ์ CarPlay Audio ในอนาคต)

---

## 3. แนวทางใช้งานจริงบนรถ AION V (เปรียบเทียบฟรี vs เสียเงิน)

| รูปแบบการใช้งาน | ค่าใช้จ่าย | สิ่งที่ทำได้บนรถ AION V |
| :--- | :---: | :--- |
| **กล่อง CarPlay AI Box (Android) + `.apk` ของ PaiVate** *(แนะนำ)* | **0 บาท** *(ค่าแอป/บิลด์ฟรี)* | เปิดเว็บได้ทุกเว็บเต็มจอ 14.6" แนวนอน, ปุ่มใหญ่ Car Mode, Ad Blocker, Private Mode, Quick Burn |
| **iPhone + Expo Go + CarPlay เดิมของ AION V** | **0 บาท** | ใช้งาน PaiVate บน iPhone และส่งเสียงออกลำโพงรถ + คุม Play/Pause ผ่านหน้า Now Playing ของ CarPlay (เปิดหน้าเว็บทัชสกรีนบนจอรถไม่ได้) |
| **Native iOS CarPlay Audio App** | **\$99/ปี** *(Apple Developer)* | ขึ้นไอคอน PaiVate Audio บนจอ CarPlay (หมวดเสียง/Now Playing เท่านั้น — Apple ไม่อนุญาตให้ทำเว็บเบราว์เซอร์บน CarPlay) |

---

## 4. โครงสร้างไฟล์สำคัญ & ระบบพัฒนาคู่ขนาน Claude + Gemini

- **เอกสารควบคุม AI:**
  - `AGENTS.md` — กฎกลางและสถาปัตยกรรม (Single Source of Truth)
  - `CLAUDE.md` — จุดเข้าสำหรับ Claude Code (อิมพอร์ต `@AGENTS.md` และ `@docs/PROGRESS.md`)
  - `GEMINI.md` — จุดเข้าสำหรับ Gemini / Antigravity
  - `docs/PROGRESS.md` — บอร์ดสถานะ, Backlog และตารางส่งไม้ต่อ (Handoff Log)
  - `docs/CARPLAY_SETUP.md` — คู่มือขอสิทธิ์และการ Build iOS CarPlay
- **สคริปต์ช่วยงาน (PowerShell):**
  - `scripts/sync-build.ps1` — ซิงก์ไฟล์ + `assets/` + `plugins/` ไปแคชบนเครื่อง (`-Check`, `-Doctor`, `-Start`, `-Clear`, `-Tunnel`)
  - `scripts/install-pkg.ps1` — ลงแพ็กเกจใหม่ในแคชบนเครื่องแล้วซิงก์ `package.json` กลับ (ห้ามรัน `npm install` บน `E:\My Drive\...`)
  - `scripts/build-apk.ps1` — ซิงก์ ตรวจโค้ด และสั่งสร้างไฟล์ `.apk` ฟรีผ่าน EAS Build
- **กฎสั่งงาน Claude + Gemini พร้อมกัน:** แบ่งไฟล์ไม่ให้แก้ไฟล์เดียวกันพร้อมกัน และอย่ารัน `sync-build.ps1` / `git commit` ชนกันในวินาทีเดียว

---

## 5. รวมคำสั่ง PowerShell ที่ใช้บ่อย (รันที่โฟลเดอร์ `PaiVate`)

```powershell
# 1. ซิงก์โค้ดและตรวจ TypeScript (ต้องผ่าน 0 errors ก่อนจบงานทุกครั้ง)
.\scripts\sync-build.ps1 -Check

# 2. ตรวจสุขภาพโปรเจกต์ Expo (20 checks)
.\scripts\sync-build.ps1 -Doctor

# 3. เปิดทดสอบบน iPhone / Android ฟรีผ่าน Expo Go
.\scripts\sync-build.ps1 -Start
.\scripts\sync-build.ps1 -Start -Tunnel   # กรณีมือถือกับคอมอยู่คนละ Wi-Fi

# 4. สร้างไฟล์ Android .apk ฟรี (สำหรับกล่อง CarPlay AI Box บน AION V)
.\scripts\build-apk.ps1

# 5. ลงแพ็กเกจเพิ่มเติมอย่างปลอดภัย (ไม่ติด TAR_ENTRY_ERROR ของ Google Drive)
.\scripts\install-pkg.ps1 <package-name>

# 6. บันทึก Baseline Commit แรกใน Git (ตั้งชื่อ/อีเมลครั้งแรกก่อน)
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git add -A
git commit -m "chore: initial PaiVate v1.0.0 baseline"
```

---

## 6. งานถัดไปที่แนะนำ (Next Steps)
1. **ออกแบบและเปลี่ยนไอคอนแอป PaiVate** ในโฟลเดอร์ `assets/` (แทนไอคอนเริ่มต้นของ Expo)
2. **รัน `.\scripts\build-apk.ps1`** เพื่อออกไฟล์ `.apk` ฟรีไปทดสอบติดตั้งบนกล่อง AI Box ในรถ AION V
3. **ทำ Baseline Commit ใน Git** เพื่อให้ Claude และ Gemini ใช้ `git diff` รีวิวงานของกันและกันได้สะดวก
4. **ฟีเจอร์เสริมรอบถัดไป (P2):** เก็บ WebView แท็บที่เปิดค้างไว้ไม่ให้รีโหลดตอนสลับแท็บ, ค้นหาคำในหน้าเว็บ (Find in Page), และเพิ่ม Unit Tests
