# PaiVate (ไปเวท) — Shared Bug & Fix Log (Claude ↔ Gemini)

> **กฎบังคับสำหรับ AI ทุกตัว (Claude & Gemini):**
> 1. **ก่อนแก้บั๊ก:** อ่านไฟล์นี้ก่อนเสมอ เพื่อดูว่าเคยมี AI ตัวไหนลองแก้ไปแล้วหรือยัง และวิธีไหนได้ผล/ไม่ได้ผล (ห้ามลองวิธีที่เคย `Failed ❌` ซ้ำโดยไม่มีเหตุผลใหม่)
> 2. **หลังเจอหรือแก้บั๊กทุกครั้ง:** เพิ่มหรืออัปเดตรายการด้านล่างให้ครบ **อาการ/สาเหตุ → วิธีที่แก้ไขไปแล้ว → ผลลัพธ์ (Outcome)**

---

## รูปแบบการบันทึก (Entry Template)

```markdown
### BUG-XXX — [ชื่อบั๊กสั้น ๆ]
- **วันที่ / AI:** YYYY-MM-DD HH:mm · [Claude / Gemini]
- **ไฟล์ที่เกี่ยวข้อง:** `path/to/file.tsx`
- **สถานะ:** `Resolved ✅` | `Needs Retest 🔄` | `Partial ⚠️` | `Failed ❌` | `Open 🔴`
- **อาการ & สาเหตุ:** อธิบายสิ่งที่เกิดขึ้นและสาเหตุรากเหง้า
- **วิธีที่แก้ไขไปแล้ว:**
  1. [รอบที่ 1] สิ่งที่ลองแก้...
- **ผลลัพธ์:** ผลหลังทดสอบ (`tsc --noEmit`, ทดสอบบน iPhone จริง ฯลฯ) และข้อควรระวังสำหรับรอบถัดไป
```

---

## บันทึกบั๊กและการแก้ไขทั้งหมด

### BUG-001 — `npm install` บน Google Drive ล้มเหลว (`TAR_ENTRY_ERROR`)
- **วันที่ / AI:** 2026-11-28 18:39 · Gemini (Antigravity)
- **ไฟล์ที่เกี่ยวข้อง:** `scripts/sync-build.ps1`, `scripts/install-pkg.ps1`
- **สถานะ:** `Resolved ✅`
- **อาการ & สาเหตุ:** รัน `npm install` โดยตรงใน `E:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate` แล้วเกิด `TAR_ENTRY_ERROR UNKNOWN: unknown error, write` เพราะระบบไฟล์จำลองของ Google Drive ล็อกไฟล์ขณะแตกแพ็กเกจจำนวนมาก
- **วิธีที่แก้ไขไปแล้ว:**
  1. แยกโฟลเดอร์แคชสำหรับ `node_modules` และรัน Expo ไปไว้ที่ไดรฟ์เครื่อง `%LOCALAPPDATA%\PaiVate\build`
  2. สร้าง `scripts/sync-build.ps1` (mirror โค้ด + `assets/` + `plugins/`) และ `scripts/install-pkg.ps1` (ลงแพ็กเกจในแคชแล้วซิงก์ `package.json` กลับ)
- **ผลลัพธ์:** ใช้งานได้นิ่ง 100% — **ข้อห้ามถาวร:** ห้ามรัน `npm install` หรือสร้าง `node_modules/` ใน `E:\My Drive\...`

### BUG-002 — `expo-doctor` แจ้งขาด peer dependency `react-native-worklets`
- **วันที่ / AI:** 2026-11-28 19:06 · Gemini (Antigravity)
- **ไฟล์ที่เกี่ยวข้อง:** `package.json`
- **สถานะ:** `Resolved ✅`
- **อาการ & สาเหตุ:** `expo-doctor` ผ่าน 19/20 และเตือนว่า `react-native-reanimated` `4.7.1` ต้องมี `react-native-worklets` เป็น direct dependency ไม่อย่างนั้นอาจ crash นอก Expo Go (native build)
- **วิธีที่แก้ไขไปแล้ว:**
  1. ติดตั้งผ่าน `.\scripts\install-pkg.ps1 react-native-worklets` และซิงก์ `package.json` กลับ
- **ผลลัพธ์:** `expo-doctor` ผ่าน **20/20 checks** และ `tsc --noEmit` ผ่าน 0 errors

### BUG-003 — `scripts/install-pkg.ps1` ค้างไม่แสดงผลเมื่อส่งชื่อแพ็กเกจแบบ positional
- **วันที่ / AI:** 2026-11-28 19:10 · Gemini (Antigravity)
- **ไฟล์ที่เกี่ยวข้อง:** `scripts/install-pkg.ps1`
- **สถานะ:** `Resolved ✅`
- **อาการ & สาเหตุ:** ใน PowerShell 5.1 พารามิเตอร์ `$Packages` ที่ใส่ `ValueFromRemainingArguments = $true` โดยไม่ระบุ `Position = 0` ทำให้ `$BuildDir` แย่งรับอาร์กิวเมนต์ตัวแรกไปแทน แล้ว PowerShell หยุดรอรับอินพุต `$Packages[0]:`
- **วิธีที่แก้ไขไปแล้ว:**
  1. เปลี่ยนเป็น `[CmdletBinding(PositionalBinding = $false)]` และใส่ `Position = 0` ให้ `$Packages` อย่างชัดเจน
- **ผลลัพธ์:** ทดสอบลง `react-native-worklets` จริงผ่านเรียบร้อยไม่ค้าง

### BUG-004 — แตะลิงก์ใน `BrowserView` แล้วหน้าเว็บรีโหลดซ้ำทุกครั้ง
- **วันที่ / AI:** 2026-11-28 22:35 · Claude Code (Opus 5.5)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/BrowserView.tsx`
- **สถานะ:** `Resolved ✅`
- **อาการ & สาเหตุ:** `BrowserView` นำค่า `tab.url` ที่ WebView รายงานกลับมาจาก `onNavigationStateChange` กลับไปใส่เป็น prop `source={{ uri: tab.url }}` ของ `<WebView>` ทำให้ทุกครั้งที่กดลิงก์ WebView สั่งโหลดหน้าเดิมซ้ำ
- **วิธีที่แก้ไขไปแล้ว:**
  1. แยก `source` เป็น local state ที่เปลี่ยนเฉพาะเมื่อผู้ใช้สั่งนำทางเอง, สลับแท็บ, หรือ remount WebView (สลับ Desktop Mode / Quick Burn / กด Retry หน้า Error)
- **ผลลัพธ์:** `tsc --noEmit` 0 errors · ผู้ใช้ทดสอบบน iPhone จริง (Expo Go) แล้วไม่รีโหลดซ้ำเวลาแตะลิงก์

### BUG-005 — ประวัติการเข้าชมบันทึกซ้ำเมื่อมี `#fragment` หรือ `/` ท้าย URL
- **วันที่ / AI:** 2026-11-28 22:50 · Claude Code (Opus 5.5)
- **ไฟล์ที่เกี่ยวข้อง:** `src/store/useHistoryStore.ts`
- **สถานะ:** `Needs Retest 🔄`
- **อาการ & สาเหตุ:** การกระโดด anchor ในหน้า (`#section`), hash routing หรือ URL ที่มี/ไม่มี `/` ท้ายชื่อ ทำให้บันทึกประวัติติดกันหลายรายการทั้งที่เป็นหน้าเดียวกัน
- **วิธีที่แก้ไขไปแล้ว:**
  1. เพิ่ม `toHistoryKey` ใน `useHistoryStore.addHistoryItem` เพื่อตัด `#fragment` และ trailing slash ก่อนเช็กซ้ำรายการล่าสุด (กรณีเข้าเว็บ A→B→A ยังบันทึกเป็นคนละครั้งตามออกแบบ)
- **ผลลัพธ์:** `tsc --noEmit` 0 errors · รอผู้ใช้ทดสอบยืนยันบน iPhone จริง

### BUG-006 — กดปุ่ม "เริ่มต้น" (Start) ใน Google Maps (Split Screen) แล้วเด้งออกจาก PaiVate ไปแอป Google Maps / App Store
- **วันที่ / AI:** 2026-11-29 00:15 · Claude Code (Opus 5.5)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/SplitMapsPane.tsx`
- **สถานะ:** `Resolved ✅`
- **อาการ & สาเหตุ:** ปุ่ม Start บน Google Maps web เรียก non-web scheme และ HTTPS Universal Link (`dir_action=navigate`, `nav=1`, `comgooglemapsurl`, ลิงก์ Store, `/maps/app`) เพื่อเปิดแอปแผนที่ภายนอก
- **วิธีที่แก้ไขไปแล้ว:**
  1. ดักบล็อกทั้ง non-web schemes และรูปแบบ HTTPS hand-off ใน `SplitMapsPane` พร้อมแสดงแจ้งเตือน 2 ภาษาแบบ throttled (ยังดูเส้นทางและจุดฟ้าได้ แต่ไม่มีเสียงนำทาง)
  2. คง log `[PaiVate][Maps] ALLOW/BLOCK <url>` ในโหมด `__DEV__` เพื่อตามจับ pattern ใหม่หาก Google เปลี่ยน URL
- **ผลลัพธ์:** `tsc --noEmit` 0 errors · ผู้ใช้ทดสอบบน iPhone จริงแล้ว: กด Start ขึ้นแจ้งเตือนและอยู่ใน PaiVate ไม่เด้งออก

### BUG-007 — กดขยายเต็มจอวิดีโอ (YouTube) ในโหมด Split Screen แล้วเด้งเต็มทั้งจอ iPhone แทนที่จะเต็มเฉพาะฝั่งวิดีโอ
- **วันที่ / AI:** 2026-11-29 00:55 · Claude Code (Opus 5.5)
- **ไฟล์ที่เกี่ยวข้อง:** `src/utils/fullscreenHelper.ts`, `src/components/BrowserView.tsx`, `src/screens/MainBrowserScreen.tsx`
- **สถานะ:** `Needs Retest 🔄`
- **อาการ & สาเหตุ:** ใน iOS WKWebView การเรียก `requestFullscreen` / `video.webkitEnterFullscreen` จะเปิด Native Fullscreen Player ทับทั้งหน้าจอ ทำให้ฝั่ง Google Maps หายไป
- **วิธีที่แก้ไขไปแล้ว:**
  1. สร้าง `src/utils/fullscreenHelper.ts` (ฉีดก่อนโหลดหน้า) เพื่อ intercept `requestFullscreen` / `video.webkitEnterFullscreen` และจำลอง Fullscreen API ให้อยู่ภายในกรอบ pane เดิม พร้อมส่งข้อความ `PSEUDO_FULLSCREEN` มาซ่อนแถบบน-ล่างของฝั่งนั้นชั่วคราว
  2. เปิด/ปิดการทำงานตามสถานะ Split View ผ่าน `injectJavaScript` ตอน runtime โดยไม่ทำให้หน้าเว็บรีโหลด
- **ผลลัพธ์:** `tsc --noEmit` 0 errors · รอผู้ใช้ทดสอบกับ YouTube บน iPhone จริง (หากยังเด้งเป็น native fullscreen ให้ log ดูว่าเว็บเรียก API ตัวไหน)

### BUG-008 — เครื่องมือสะท้อนหน้าจอ iPhone ขึ้น Windows (`uxplay-windows` เด้ง / `LetsView` จำกัดเวลา)
- **วันที่ / AI:** 2026-11-28 23:09–23:28 · Gemini (Antigravity)
- **ไฟล์ที่เกี่ยวข้อง:** สภาพแวดล้อมเครื่องพัฒนา Windows (ไม่ใช่โค้ดแอป)
- **สถานะ:** `Resolved ✅`
- **อาการ & สาเหตุ:**
  1. `uxplay-windows` v2.0.0.1736 เด้งปิดตัวเองทันทีเมื่อตั้ง `renderer_mode = d3d12` บนการ์ดจอ NVIDIA และแม้แก้กลับเป็น `d3d11` ก็ยังตัดการสะท้อนภาพเมื่อเริ่มรับสตรีมวิดีโอจาก iPhone
  2. `LetsView` เวอร์ชัน Store เปลี่ยนเป็น Freemium จำกัดเวลาใช้งานต่อรอบ
- **วิธีที่แก้ไขไปแล้ว:**
  1. [รอบที่ 1] แก้ Registry `HKCU:\Software\leapbtw\uxplay-windows\renderer_mode` จาก `d3d12` → `d3d11` (แก้เด้งตอนเปิดได้ แต่สตรีมภาพยังหลุด)
  2. [รอบที่ 2] ถอนการติดตั้ง `uxplay-windows` และ `LetsView` ออก แล้วดาวน์โหลดตัวติดตั้งทางการของ **5KPlayer** (ฟรี AirPlay ไม่จำกัดเวลา) ไปไว้ที่ Desktop
- **ผลลัพธ์:** ใช้ **5KPlayer** (AirPlay ไร้สายฟรีไม่จำกัดเวลา) หรือ **3uTools** (สาย USB ฟรีไม่จำกัดเวลา) แทน
