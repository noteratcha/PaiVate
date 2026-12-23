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
- **สถานะ:** `Resolved ✅` (ผู้ใช้ทดสอบบน iPhone ผ่าน 2026-11-29 · commit `4a9d2f8`)
- **อาการ & สาเหตุ (ยืนยันจาก log จริง ไม่ใช่การเดา):**
  1. iOS WKWebView: `requestFullscreen` / `video.webkitEnterFullscreen` เปิด Native Player ทับทั้งเครื่อง
  2. **สาเหตุหลักที่หาเจอทีหลัง:** YouTube เวอร์ชันเดสก์ท็อป (`?app=desktop`) ไม่ใส่ `playsinline` → iOS **เปิด native fullscreen เองตั้งแต่กด play** โดยไม่เรียก JS API ใดเลย (intercept API อย่างเดียวจึงไม่มีผล)
  3. YouTube ตัดสินตอนโหลดหน้าว่าจะแสดงปุ่มเต็มจอหรือไม่จาก `document.fullscreenEnabled` (iPhone = false)
  4. ปุ่มควบคุม/ปุ่มย่อจอของ YouTube มือถืออยู่ **นอก** `#movie_player` → ถ้าขยายแค่ `#movie_player` กล่องจะบังปุ่ม ย่อจอไม่ได้
- **วิธีที่แก้ไขไปแล้ว:**
  1. [รอบ 1] `fullscreenHelper.ts` ฉีดก่อนโหลดหน้า intercept Fullscreen API + จำลอง API, ส่ง `PSEUDO_FULLSCREEN` · toggle ตอน runtime ด้วย `injectJavaScript` → **ไม่พอ** (ยังเต็มทั้งเครื่อง — ดูสาเหตุข้อ 2)
  2. [รอบ 2] safety net ฟัง `webkitbeginfullscreen` / `webkitpresentationmodechanged` แล้วสั่ง `webkitSetPresentationMode('inline')` ครั้งเดียว → **ไม่ได้ผล** iOS ไม่ยอมออกระหว่าง transition · ภาพดำ/เสียงหายเพราะ iOS pause หลังออก
  3. [รอบ 3] ตรึง CSS ภายในกล่อง player + repaint video → ภาพกลับมา
  4. [รอบ 4] เพิ่ม dev log sink (`src/utils/devLog.ts` → `http://<metro-host>:8099/log`) เพื่ออ่าน log จากเครื่องจริง — **จุดเปลี่ยนสำคัญ** หลังจากนี้แก้ตรงสาเหตุได้
  5. [รอบ 5] บังคับ `playsinline` ให้ทุก `<video>` (MutationObserver + patch `play()`), safety net retry ออกจาก native 4 จังหวะ + resume หลัง `webkitendfullscreen` 600ms, `fullscreenEnabled` = true เสมอ, ถ้าไม่มี contain ให้ fallback native player
  6. [รอบ 6] contain กล่องนอกสุด (`#player-container-id` ก่อน) ให้ปุ่มของเว็บอยู่ในกรอบ, dispatch `fullscreenchange` แบบ bubbles บน element, เพิ่มปุ่ม ✕ ของ PaiVate ซ่อนเองหลัง 3 วิ แตะเพื่อแสดง
- **ผลลัพธ์:** ใช้งานได้ — เต็มเฉพาะฝั่ง, มีเสียง, ย่อได้ทั้งปุ่ม YouTube และ ✕, แถบล่างไม่หาย
- **ข้อควรระวังรอบถัดไป:**
  - "เสียงหาย" หลังโหลดหน้า/วิดีโอถัดไป = YouTube autoplay แบบ **muted** เอง (log: `play muted=true`) ไม่ใช่บั๊กของเรา
  - Fast Refresh (`r`) บางครั้งไม่อัปเดต iPhone — ตรวจด้วย log `[App] devLog ready` ถ้าไม่ขึ้นใหม่ ให้ผู้ใช้เขย่าเครื่อง → Reload
  - สคริปต์ใน WebView มีผลหลังรีโหลดหน้าเว็บเท่านั้น
  - ห้ามแก้ต่อโดยเดา — เปิด log sink ก่อน (`node scratchpad/logsrv/server.js` หรือเขียนใหม่: HTTP POST `/log` บนพอร์ต 8099)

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

### BUG-009 — เสียงวิดีโอหายหลังกดเต็มจอ/ย่อจอใน Split Screen
- **วันที่ / AI:** 2026-11-29 00:45 · Claude Code (Opus 5.5)
- **ไฟล์ที่เกี่ยวข้อง:** `src/utils/fullscreenHelper.ts`
- **สถานะ:** `Resolved ✅` (ผู้ใช้ทดสอบบน iPhone ผ่าน)
- **อาการ & สาเหตุ:** หลังเข้า contained fullscreen เสียงหาย แต่ log ยืนยัน `muted=false volume=1 paused=false` (ไม่ใช่การ mute ระดับ element) · สาเหตุที่เป็นไปได้สูงสุด: `repaintVideo()` สลับ `display:none` → แสดงกลับ บน `<video>` ที่กำลังเล่น ทำให้ iOS ตัดเสียง
- **วิธีที่แก้ไขไปแล้ว:**
  1. ลบการสลับ `display:none` ออก (ไม่จำเป็นแล้ว เพราะปัญหาภาพดำแก้ที่ต้นเหตุด้วย `playsinline` ใน BUG-007) — คงไว้แค่ log ขนาด
- **ผลลัพธ์:** เสียงไม่หายหลังเต็มจอ/ย่อจอ · **ห้าม** ใช้ `display:none` toggle บนวิดีโอที่กำลังเล่นเพื่อ repaint อีก
- **หมายเหตุ:** ผู้ใช้ยืนยันว่า "ปิดโหมดเงียบแล้วก็ยังเงียบ" → ไม่ใช่สวิตช์เงียบ

### BUG-010 — หน้าต่าง "อัปเกรดเป็น Google Maps ที่เก่งกว่าเดิม" ค้างในจอ Maps / แผนที่หายทั้งจอ
- **วันที่ / AI:** 2026-11-29 00:35–00:50 · Claude Code (Opus 5.5)
- **ไฟล์ที่เกี่ยวข้อง:** `src/utils/mapsHelper.ts`, `src/components/SplitMapsPane.tsx`
- **สถานะ:** `Resolved ✅` (ผู้ใช้ยืนยัน 2026-11-29: แผนที่ปกติ และหน้าต่างอัปเกรดไม่โผล่แล้ว)
- **อาการ & สาเหตุ:**
  1. [รอบ 1] สคริปต์ไม่กดเลย — **regex escape ผิดใน JS ที่อยู่ใน TS template literal**: เขียน `\s` ใน template → JS ได้ตัว `s` ธรรมดา (`/Googles*Maps/`) เงื่อนไขไม่เคยจริง
  2. [รอบ 2] เจอปุ่มและ `.click()` ทุก 2 วิ แต่หน้าต่างไม่ปิด — Google ไม่ตอบสนอง synthetic click (log `MAPS_PROMPT_DISMISSED` รัว)
  3. [รอบ 3] fallback ซ่อนหน้าต่างแบบไล่ ancestor จนเจอ `position:fixed`/`role=dialog` — หาไม่เจอจึงไล่ขึ้นไปซ่อน**กล่องที่ครอบทั้งแอป Maps** → แผนที่หายทั้งจอ
- **วิธีที่แก้ไขไปแล้ว:**
  1. ใน TS template literal ต้องเขียน backslash สองตัว (`\\s`) เพื่อให้ JS ได้ `\s` · **ตรวจทุกครั้งด้วยการคอมไพล์แล้ว `new Function(js)` + พิมพ์ regex ที่ได้จริงออกมาดู**
  2. ส่ง touch/pointer/mouse event ครบชุดที่กลางปุ่ม (ลอง 2 ครั้ง) — ยังไม่ได้ผล
  3. ซ่อนเฉพาะ "การ์ดเล็กที่สุดที่มีทั้ง label และคำว่า Google Maps" และต้อง < 60% ของ viewport · scrim ซ่อนเฉพาะชั้นเต็มจอที่ **โปร่งแสง (0 < alpha < 1)** และไม่มีลูก/ข้อความ
- **ผลลัพธ์:** ใช้งานได้ — แผนที่ปกติ หน้าต่างไม่ค้าง · log `MAPS_PROMPT_HIDDEN card: DIV 509x0` (การ์ดที่ซ่อนสูง 0 แต่ผู้ใช้ยืนยันว่าหน้าต่างหาย) · ถ้า Google เปลี่ยนโครงสร้างแล้วหน้าต่างกลับมาค้าง ให้ลองเลือกการ์ดที่ `height > 0`
- **ข้อควรระวัง:** ห้ามซ่อน element ใหญ่ใน Google Maps โดยไม่จำกัดขนาด · ทดสอบเงื่อนไขด้วยค่าตัวอย่างก่อนส่งให้ผู้ใช้

### BUG-011 — YouTube เล่นวิดีโอแบบปิดเสียง (🔇) เองหลังโหลดหน้า/เพลงถัดไป
- **วันที่ / AI:** 2026-11-29 00:40–00:55 · Claude Code (Opus 5.5)
- **ไฟล์ที่เกี่ยวข้อง:** `src/utils/mediaHelper.ts` (`AUTO_UNMUTE_INJECTED_JS`), `src/components/BrowserView.tsx`
- **สถานะ:** `Resolved ✅` (ผู้ใช้ยืนยัน "มีเสียงตั้งแต่เริ่ม")
- **อาการ & สาเหตุ:** log `video play muted=true` — เป็นนโยบาย muted-autoplay ของ YouTube เอง ไม่ใช่บั๊กของแอป แต่ไม่สะดวกตอนขับรถ
- **วิธีที่แก้ไขไปแล้ว:**
  1. [รอบ 1] unmute ตามหลังเมื่อ `playing` (300ms) → มีเสียงแต่เงียบช่วงแรก
  2. [รอบ 2] override setter `HTMLMediaElement.prototype.muted`: ปฏิเสธการ mute บน `<video>` ที่ไม่ได้เกิดจากการแตะของผู้ใช้ (ภายใน 1.5 วิ) + ลบ attribute `muted` ตอน `loadstart` · ถ้าผู้ใช้กด mute เอง เคารพจนรีโหลดหน้า
- **ผลลัพธ์:** มีเสียงตั้งแต่เริ่ม · ไอคอน 🔇 ของ YouTube อาจค้างแวบหนึ่ง (สถานะภายในของ YouTube)

---

## รายการบั๊กจากการตรวจสอบละเอียด (Audit 2026-11-29 00:57 โดย Gemini — ส่งให้ Claude แก้ไข)

### BUG-012 — หน้า Error (`loadError`) ใน `BrowserView` ค้างถาวรแม้เปลี่ยนแท็บหรือพิมพ์ URL ใหม่
- **วันที่ / AI:** 2026-11-29 00:57 · Gemini (Audit)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/BrowserView.tsx`
- **สถานะ:** `Needs Retest 🔄` (แก้โดย Claude Code (Opus 5.5) 2026-11-29 · `tsc` ผ่าน)
- **อาการ & สาเหตุ:** เมื่อแท็บหนึ่งโหลดไม่ขึ้น (`loadError !== null`) `<WebView>` จะถูก unmount เพื่อแสดงหน้า Error fallback แต่เมื่อผู้ใช้พิมพ์ URL ใหม่ใน AddressBar, สลับไปแท็บอื่น (`webViewKey` เปลี่ยน), หรือกด Quick Burn โค้ด lines 157–162 อัปเดตแค่ `source` โดยไม่รีเซ็ต `loadError` เป็น `null` ทำให้หน้า Error ค้างทับทุกแท็บจนกว่าจะกด Retry
- **วิธีที่แก้ไขไปแล้ว:**
  1. [Claude 2026-11-29] ในบล็อกที่อัปเดต `source` ระหว่าง render ของ `BrowserView` — ทั้งกรณี `webViewKey` เปลี่ยน (สลับแท็บ / Desktop toggle / Quick Burn) และกรณี `tab.url` เปลี่ยนจากผู้ใช้สั่งนำทาง (ไม่ใช่ URL ที่ WebView รายงานเอง) → `setLoadError(null)` พร้อมกัน
- **ผลลัพธ์:** `.\scripts\sync-build.ps1 -Check` 0 errors · รอทดสอบบน iPhone (เปิด URL ที่โหลดไม่ได้ → สลับแท็บ/พิมพ์ URL ใหม่ หน้า Error ต้องหาย) · ข้อจำกัด: พิมพ์ URL **เดิม** ซ้ำจะไม่รีเซ็ต (URL ไม่เปลี่ยน) — ใช้ปุ่ม Retry / Reload แทน

### BUG-013 — Face ID / App Lock ไม่ล็อกตอนเปิดแอปครั้งแรก (Cold Launch)
- **วันที่ / AI:** 2026-11-29 00:57 · Gemini (Audit)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/PrivacyOverlay.tsx`, `src/store/useSettingsStore.ts`, `App.tsx`
- **สถานะ:** `Needs Retest 🔄` (แก้โดย Claude Code (Opus 5.5) 2026-11-29 · `tsc` ผ่าน)
- **อาการ & สาเหตุ:** `useSettingsStore` โหลดค่าจาก `AsyncStorage` แบบ async ทำให้ตอน mount ครั้งแรก `appLockEnabled` เป็น `false` → `PrivacyOverlay` ตั้ง `useState(false)` ให้ `isLocked` ต่อมาเมื่อ AsyncStorage hydrate เสร็จและ `appLockEnabled` เปลี่ยนเป็น `true` แต่ `isLocked` ยังเป็น `false` ทำให้ `useEffect` ไม่สั่งล็อก/ไม่เรียก Face ID ตอนเปิดแอปครั้งแรก (จะล็อกเฉพาะหลังพับแอปลงพื้นหลังแล้วกลับมา)
- **วิธีที่แก้ไขไปแล้ว:**
  1. [Claude 2026-11-29] `useSettingsStore`: เพิ่ม `hasHydrated` (runtime เท่านั้น — ตัดออกด้วย `partialize` ไม่ถูกบันทึกลง `AsyncStorage`) ตั้งเป็น `true` ใน `onRehydrateStorage` ซึ่งถูกเรียกทั้งกรณีสำเร็จและ error (แอปจึงไม่ค้าง)
  2. `App.tsx` ส่ง `settingsHydrated` ให้ `PrivacyOverlay`
  3. `PrivacyOverlay`: ตัดสินใจล็อกตอน cold launch **ครั้งเดียว** เมื่อ hydrate เสร็จ (`coldLaunchHandledRef`) — ถ้า `appLockEnabled === true` → `isLocked = true` → เรียก Face ID · การเปลี่ยน `appLockEnabled` ภายหลัง (ผู้ใช้เปิดสวิตช์ใน Settings หลังผ่าน Face ID แล้ว) **ไม่**ทำให้ล็อกทันที จะล็อกเมื่อแอปลง background เท่านั้น (เหมือนเดิม)
  4. ระหว่างยังไม่ hydrate แสดงฉากทึบสี `theme.background` คลุมแอป (ไม่กี่ ms) กันหน้าเว็บโผล่ก่อนล็อก
- **ผลลัพธ์:** `.\scripts\sync-build.ps1 -Check` 0 errors · รอทดสอบบน iPhone: (ก) เปิด App Lock → ปิดแอปจาก App Switcher → เปิดใหม่ ต้องขึ้นหน้าล็อก + Face ID (ข) เปิดสวิตช์ App Lock ใน Settings ผ่าน Face ID แล้วต้อง **ไม่**ล็อกซ้ำทันที · หมายเหตุ: Expo Go แสดง prompt Face ID ของ Expo Go เอง

### BUG-014 — Event ค้างจากแท็บเก่าขณะสลับแท็บ/Quick Burn อาจเขียนทับแท็บใหม่และรั่ว URL แท็บส่วนตัวเข้าประวัติ
- **วันที่ / AI:** 2026-11-29 00:57 · Gemini (Audit)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/BrowserView.tsx`, `src/screens/MainBrowserScreen.tsx`
- **สถานะ:** `Resolved ✅` (ตรวจแบบ static — แก้โดย Claude Code (Opus 5.5) 2026-11-29 · `tsc` ผ่าน)
- **อาการ & สาเหตุ:** `handleNavigationChange` และ `handleLoadProgress` ใน `MainBrowserScreen.tsx` อ้างอิง `activeTab.id` และ `activeTab.isPrivate` ปัจจุบันแทนที่จะรับ ID/isPrivate ของแท็บที่ส่ง event หาก WebView ของแท็บส่วนตัวส่ง `onNavigationStateChange` ล่าช้าขณะกำลังสลับไปแท็บปกติหรือกด Quick Burn อาจเขียนทับ URL แท็บปกติและบันทึก URL แท็บส่วนตัวลง `useHistoryStore` ได้
- **วิธีที่แก้ไขไปแล้ว:**
  1. [Claude 2026-11-29] `BrowserView` export `BrowserEventSource { tabId, isPrivate }` (memo จาก `tab.id`/`tab.isPrivate` ของ WebView ตัวที่ render) และส่งเป็นอาร์กิวเมนต์แรกของ `onNavigationChange`, `onLoadProgress`, `onPseudoFullscreenChange` ทุกครั้ง
  2. `MainBrowserScreen.handleNavigationChange` ไม่อ้าง `activeTab` แล้ว — หาแท็บต้นทางสด ๆ จาก `useTabsStore.getState()` ด้วย `source.tabId`; ถ้าไม่เจอ (ปิดไปแล้ว / ถูก Quick Burn) → ทิ้ง event · บันทึกประวัติเฉพาะเมื่อ `source.isPrivate === false` **และ** แท็บใน store `isPrivate === false`
  3. `handleLoadProgress` อัปเดตเฉพาะ `source.tabId` ที่ยังมีอยู่ · `handlePseudoFullscreenChange` รับเฉพาะ event จากแท็บที่แสดงอยู่
- **ผลลัพธ์:** `.\scripts\sync-build.ps1 -Check` 0 errors · event ช้าจากแท็บอื่นไม่สามารถเขียนทับแท็บปัจจุบันหรือรั่ว URL ส่วนตัวเข้าประวัติได้ตามโครงสร้างโค้ด

### BUG-015 — `AUTO_UNMUTE_INJECTED_JS` fallback `v.muted = true` ชนกับ setter ตัวเอง ทำให้วิดีโอค้างหยุดเล่นถาวร
- **วันที่ / AI:** 2026-11-29 00:57 · Gemini (Audit)
- **ไฟล์ที่เกี่ยวข้อง:** `src/utils/mediaHelper.ts`
- **สถานะ:** `Resolved ✅` (ตรวจแบบ static + จำลอง DOM ด้วย node — แก้โดย Claude Code (Opus 5.5) 2026-11-29)
- **อาการ & สาเหตุ:** ใน `tryUnmute` (line 102) เมื่อ iOS ปฏิเสธการเล่นแบบมีเสียงแล้วสั่ง pause วิดีโอ โค้ด fallback สั่ง `v.muted = true` เพื่อกลับไปเล่นแบบปิดเสียง แต่คำสั่งนี้วิ่งเข้า setter `HTMLMediaElement.prototype.muted` ที่เรา override ไว้เอง (line 62) ซึ่งปฏิเสธการ mute ที่ไม่มี user gesture และบังคับกลับเป็น `false` ทำให้ `v.play()` ล้มเหลวซ้ำและวิดีโอหยุดค้าง (และหาก re-mute สำเร็จก็ต้องกันไม่ให้ `playing` วนลูป `tryUnmute` ไม่รู้จบ)
- **วิธีที่แก้ไขไปแล้ว:**
  1. [Claude 2026-11-29] fallback ใช้ setter ดั้งเดิม `mutedDesc.set.call(v, true)` (ไม่ผ่าน override) และตั้ง `v.__pvUnmuteBlocked = true`
  2. `tryUnmute` ข้ามวิดีโอที่ติด flag (ทั้งตอนรับ `playing` และใน timeout) → ไม่วนลูป · setter override ยอมให้ mute ได้สำหรับวิดีโอที่ติด flag
  3. flag ถูกล้างตอน `loadstart` (สื่อใหม่บน element เดิม เช่น YouTube เพลงถัดไป) → ลอง unmute ใหม่ได้ 1 ครั้งต่อสื่อ
- **ผลลัพธ์:** `new Function(js)` ผ่าน · จำลอง DOM ด้วย node (OS pause เมื่อ unmute): ผลคือ `muted=true paused=false plays=1 blocked=true` = เล่นต่อแบบปิดเสียง 1 ครั้ง ไม่วนลูป · การ mute โดยเว็บบนวิดีโอปกติยังถูกปฏิเสธ (BUG-011 ยังทำงาน)

### BUG-016 — ความไม่สอดคล้องของ Contained Fullscreen (`initialContainRef` ค้าง, `PV_DEBUG` รั่วใน production, `onLoadEnd` รีเซ็ตแถบผิดจังหวะ, SPA detach ค้าง `overflow:hidden`)
- **วันที่ / AI:** 2026-11-29 00:57 · Gemini (Audit)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/BrowserView.tsx`, `src/utils/fullscreenHelper.ts`, `src/screens/MainBrowserScreen.tsx`
- **สถานะ:** `Needs Retest 🔄` (แก้โดย Claude Code (Opus 5.5) 2026-11-29 · `tsc` + `new Function` ผ่าน)
- **อาการ & สาเหตุ:**
  1. `BrowserView.tsx`: `initialContainRef` ถูกจับค่าแค่ตอน mount ครั้งแรก เมื่อสลับแท็บหรือ remount WebView (`webViewKey` เปลี่ยน) ค่าเริ่มต้นของ `beforeContentJS` ยังใช้ค่าเก่า
  2. `BrowserView.tsx` lines 184–190: `syncContainFullscreen` ส่ง `PV_DEBUG` postMessage แม้ใน production build (`!__DEV__`)
  3. `BrowserView.tsx` line 363 + `MainBrowserScreen.tsx` line 117: `onLoadEnd` สั่ง `onPseudoFullscreenChange(false)` เสมอ (อาจเด้งแถบ AddressBar กลับมาทับวิดีโอระหว่างโหลด subframe) และใน `MainBrowserScreen` ถ้า `paneFullscreen` ค้าง `true` ขณะ `activeTab.url` ว่างหรือปิด Split View แถบ AddressBar จะถูกซ่อนเพราะ `&& !paneFullscreen`
  4. `fullscreenHelper.ts`: หาก DOM ของ player ถูกลบระหว่าง SPA navigation (`current && !current.isConnected`) คลาส `html.__pv-fs-lock` (`overflow: hidden`) จะค้างทำให้เลื่อนหน้าเว็บไม่ได้ และหาก `document.documentElement` ยังเป็น null ตอน `beforeContentJS` รัน `MutationObserver` จะ fail เงียบ ๆ ไม่ได้จับ `<video>` ใหม่
- **วิธีที่แก้ไขไปแล้ว:**
  1. [Claude 2026-11-29] `BrowserView`: แทน `initialContainRef` ด้วย `containRef` (อัปเดตทุก render) และ `beforeContentJS` memo ขึ้นกับ `webViewKey` → WebView ใหม่ทุกตัวได้ค่า contain ปัจจุบัน (การเปิด/ปิด Split ยังไม่รีโหลดหน้า เพราะ key ไม่เปลี่ยน)
  2. `syncContainFullscreen`: โค้ดส่ง `PV_DEBUG` ถูกใส่เฉพาะเมื่อ `__DEV__`
  3. `onLoadEnd` ไม่รีเซ็ตแบบตาบอดแล้ว — เรียก `window.__pvReportFs()` (ใหม่ใน helper) ให้หน้าเว็บรายงานสถานะจริง `PSEUDO_FULLSCREEN active=!!current` · `MainBrowserScreen` ใช้ `paneFullscreenActive = paneFullscreen && splitViewEnabled && !!activeTab.url` และรีเซ็ต state เมื่อปิด Split / ไม่มี URL → แถบไม่ถูกซ่อนค้าง
  4. `fullscreenHelper.ts`: จำรายการ ancestor ที่ติดคลาส `__pv-fs-anc` ไว้ล้างได้แม้กล่องหลุดจาก DOM · MutationObserver ตรวจ `removedNodes` → ถ้า `current` หลุด (`!isConnected`) เรียก `exitFs()` (ปลด `__pv-fs-lock`, ซ่อนปุ่ม ✕, `post(false)`) · ถ้า `document.documentElement` ยังเป็น null ตอนติดตั้ง ให้ retry ทุก 25ms (สูงสุด 200 ครั้ง) แทนการ fail เงียบ
- **ผลลัพธ์:** `.\scripts\sync-build.ps1 -Check` 0 errors · `new Function(js)` ผ่านทั้ง `getContainFullscreenJS(true/false, dev/prod)` และ wrapper ของ `syncContainFullscreen` · รอทดสอบบน iPhone ว่า contained fullscreen YouTube (BUG-007) ยังทำงานเหมือนเดิม และแถบกลับมาหลังกด ✕ / เปลี่ยนวิดีโอ

### BUG-017 — ขอบ Dynamic Island ทับจอ Maps แนวนอนบน iPhone & `resizeTimerRef` ไม่ถูกเคลียร์ตอน unmount
- **วันที่ / AI:** 2026-11-29 00:57 · Gemini (Audit)
- **ไฟล์ที่เกี่ยวข้อง:** `src/screens/MainBrowserScreen.tsx`, `src/components/SplitMapsPane.tsx`
- **สถานะ:** `Needs Retest 🔄` (แก้โดย Claude Code (Opus 5.5) 2026-11-29 · `tsc` ผ่าน)
- **อาการ & สาเหตุ:**
  1. `MainBrowserScreen.tsx` ใช้ `<SafeAreaView edges={['top', 'bottom']}>` โดยไม่รวม `left`/`right` ทำให้บน iPhone แนวนอน แถบ Dynamic Island/Notch ทับขอบซ้ายของ `SplitMapsPane` และปุ่ม floating pill (เห็นชัดเจนจากภาพหน้าจอจริงบน iPhone)
  2. `SplitMapsPane.tsx` สร้าง `setTimeout` ใน `resizeTimerRef` แต่ไม่มี `useEffect` cleanup เพื่อ `clearTimeout` เมื่อ component ถูก unmount
- **วิธีที่แก้ไขไปแล้ว:**
  1. [Claude 2026-11-29] `MainBrowserScreen` `SafeAreaView edges={['top', 'bottom', 'left', 'right']}`
  2. `SplitMapsPane`: `useEffect` cleanup ตอน unmount → `clearTimeout(resizeTimerRef.current)`
- **ผลลัพธ์:** `.\scripts\sync-build.ps1 -Check` 0 errors · รอทดสอบบน iPhone แนวนอน (หมุนทั้งสองทิศ) ว่า Dynamic Island ไม่ทับแผนที่/ปุ่ม pill (ขอบซ้าย-ขวาจะมีแถบสีพื้นหลังแทน)

### BUG-018 — `TabSwitcherModal` แสดง segment เก่าแวบหนึ่งก่อนสลับ & การ์ดใบสุดท้ายยืดเต็มความกว้างเมื่อจำนวนแท็บเป็นเลขคี่
- **วันที่ / AI:** 2026-11-29 00:57 · Gemini (Audit)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/TabSwitcherModal.tsx`
- **สถานะ:** `Needs Retest 🔄` (แก้โดย Claude Code (Opus 5.5) 2026-11-29 · `tsc` ผ่าน)
- **อาการ & สาเหตุ:**
  1. `selectedSegment` ซิงก์เฉพาะใน `Modal.onShow` ซึ่งทำงานหลังแอนิเมชันจบ ทำให้เห็น segment เก่าแวบหนึ่งตอนเปิด Modal
  2. `FlatList` 2/3 คอลัมน์ใช้ `card: { flex: 1 }` โดยไม่จำกัด `maxWidth` เมื่อแถวสุดท้ายมีแท็บไม่เต็มแถว การ์ดจะยืดเต็มความกว้าง 100% ผิดสัดส่วน
- **วิธีที่แก้ไขไปแล้ว:**
  1. [Claude 2026-11-29] ซิงก์ `selectedSegment = activeMode` **ระหว่าง render** เมื่อ `visible` เปลี่ยนเป็น `true` (pattern `prevVisible` state — เร็วกว่า `useEffect` จึงไม่มีเฟรมเก่าแวบ) และลบ `onShow` ออก
  2. แทน `maxWidth` (เปอร์เซ็นต์ไม่หัก `gap` ทำให้กว้างไม่เท่ากัน) ด้วยการเติม filler ล่องหน (`null` → `<View style={{flex:1}} />`) ให้แถวสุดท้ายครบคอลัมน์ → การ์ดทุกใบกว้างเท่ากันเป๊ะ · แท็บว่างยังแสดง `ListEmptyComponent` ตามเดิม
- **ผลลัพธ์:** `.\scripts\sync-build.ps1 -Check` 0 errors · รอทดสอบบน iPhone (เปิดแท็บ 1/3/5 แท็บ, สลับ Normal/Private แล้วเปิด Modal ใหม่)

### BUG-019 — `devLog.ts` ยิง HTTP พอร์ต 8099 และพ่น error ซ้ำตลอดเวลาที่ไม่ได้เปิด log server & `BottomToolbar` label ผิด
- **วันที่ / AI:** 2026-11-29 00:57 · Gemini (Audit)
- **ไฟล์ที่เกี่ยวข้อง:** `src/utils/devLog.ts`, `src/components/BottomToolbar.tsx`, `src/i18n/translations.ts`
- **สถานะ:** `Resolved ✅` (ตรวจแบบ static — แก้โดย Claude Code (Opus 5.5) 2026-11-29 · `tsc` ผ่าน)
- **อาการ & สาเหตุ:**
  1. `devLog.ts` ยิง `fetch('http://<devHost>:8099/log')` ทุกครั้งที่เรียก `devLog` และพ่น `[PaiVate][devLog] sink unreachable` ซ้ำทุกบรรทัดใน Metro console เมื่อไม่ได้เปิด dev log server
  2. `BottomToolbar.tsx` line 124 ใช้ `accessibilityLabel={t.bookmarks}` บนปุ่มเมนู `☰` (ควรใช้ label เมนูที่ถูกต้องใน `translations.ts` ทั้ง `th`/`en`) และลบ `mapsPaneTitle` ที่ไม่ได้ใช้แล้วออกถ้าไม่จำเป็น
- **วิธีที่แก้ไขไปแล้ว:**
  1. [Claude 2026-11-29] `devLog.ts`: flag `sinkEnabled` — fetch ล้มเหลวครั้งแรกปิด forwarding และพิมพ์แจ้งเตือน**ครั้งเดียว** (`forwarding disabled until reload`) · `console.log` ยังทำงานปกติ · ต้องการใช้ sink ให้เปิด server ก่อนแล้ว Reload แอป
  2. เพิ่ม string `menu` (`th: 'เมนู'`, `en: 'Menu'`) ใน `TranslationStrings` และใช้เป็น `accessibilityLabel` ปุ่ม ☰ ใน `BottomToolbar` · ลบ `mapsPaneTitle` ที่ไม่ได้ใช้ออกจาก interface และทั้ง 2 ภาษา
- **ผลลัพธ์:** `.\scripts\sync-build.ps1 -Check` 0 errors · BottomToolbar ยังแสดงตลอด (ไม่แตะ logic การแสดงผล)

---

### BUG-020 — GitHub Actions สร้าง `.ipa` รอบที่ 1 ล้มเหลวที่ `ExpoModulesJSI` xcframework (exit code 65)
- **วันที่ / AI:** 2026-11-29 11:20–11:34 · Gemini (Antigravity)
- **ไฟล์ที่เกี่ยวข้อง:** `.github/workflows/build-ios-ipa.yml`
- **สถานะ:** `Resolved ✅` (Build #2 ผ่าน 100% ได้ไฟล์ `PaiVate-v1.0.0-unsigned.ipa` เรียบร้อย · commit `fc9bcbf`)
- **อาการ & สาเหตุ:** GitHub Actions Run #1 (`46223160692`) ล้มเหลวในขั้นตอน `Build unsigned Release .app (iphoneos)` ด้วย `exit code 65` ที่ `PhaseScriptExecution [CP-User] Build ExpoModulesJSI xcframework` · ตรวจสอบ `node_modules/expo-modules-jsi/apple/Package.swift` บรรทัดที่ 1 พบว่ากำหนด `// swift-tools-version: 6.2` (Expo SDK 58 ต้องใช้ **Xcode 26.4+ / Swift 6.2+**) แต่เวิร์กโฟลว์ตั้ง `runs-on: macos-15` ซึ่งค่าเริ่มต้นเป็น **Xcode 16.4 (Swift 6.1)** จึงคอมไพล์ `ExpoModulesJSI` ไม่ได้
- **วิธีที่แก้ไขไปแล้ว:**
  1. เปลี่ยน runner จาก `macos-15` → **`macos-26`** (Apple Silicon arm64, ค่าเริ่มต้นเป็น Xcode 26.6 / Swift 6.2+ ฟรีสำหรับ Public repo) และอัปเดตคีย์ CocoaPods cache เป็น `pods-macos26-*` เพื่อไม่ให้ดึงแคชเก่าจาก `macos-15`
  2. เพิ่มขั้นตอน `Verify Xcode & Swift toolchain` พิมพ์เวอร์ชัน Xcode/Swift/Node ใน log และเพิ่มสรุป error ท้าย log (`grep` จาก `/tmp/xcodebuild.log`) หาก `xcodebuild` ล้มเหลวในอนาคตจะได้เห็นสาเหตุทันที
- **ผลลัพธ์:** GitHub Actions Run #2 (`46224544767`) ผ่านทุกขั้นตอน (`Build unsigned Release .app` 8 นาที 5 วินาที, `Package unsigned .ipa`, `Upload unsigned .ipa artifact` สำเร็จ 100%) ได้ Artifact `PaiVate-iOS-v1.0.0-unsigned-ipa` พร้อมติดตั้งบน iPhone ผ่าน SideStore!

---

### BUG-021 — บิลด์ Android Release `.apk` บน Windows ล้มเหลวจาก Windows `MAX_PATH` 260 ตัวอักษรใน Ninja/CMake (`worklets` & `reanimated`)
- **วันที่ / AI:** 2026-11-30 21:11–21:38 · Gemini (Antigravity)
- **ไฟล์ที่เกี่ยวข้อง:** `scripts/build-apk-local.ps1`, `.github/workflows/build-android-apk.yml`
- **สถานะ:** `Resolved ✅` (GitHub Actions Android Run #1 ผ่าน 100% ได้ไฟล์ `PaiVate-v1.0.0-android.apk` 17.45 MB เรียบร้อย)
- **อาการ & สาเหตุ:** เมื่อรัน `.\gradlew.bat assembleRelease` จาก `%LOCALAPPDATA%\PaiVate\build\android` (`C:\Users\AomNote\AppData\Local\PaiVate\build` ยาว 44 ตัวอักษร) ตัว `ninja.exe` (CMake 3.22.1) สร้างพาธออบเจ็กต์ C++ ซ้อนพาธเต็มเข้าไปใน `CMakeFiles` จนเกิน 260 ตัวอักษรของ Windows `MAX_PATH` (ทั้งใน `:react-native-worklets:buildCMakeRelWithDebInfo` ที่ 263 ตัวอักษร และใน `:app:buildCMakeRelWithDebInfo` ที่ relative path `rnreanimated_autolinked_build/.../ComponentDescriptors.cpp.o` ยาวทะลุ 260 ตัวอักษรเองแม้ย้าย `buildStagingDirectory`)
- **วิธีที่แก้ไขไปแล้ว:**
  1. [รอบที่ 1 — Failed ❌] map ไดรฟ์สั้นด้วย `subst P: "%LOCALAPPDATA%\PaiVate\build"` → พังที่ `P:\android\settings.gradle:29` เพราะ `expo-autolinking` / Node `require.resolve` resolve พาธไม่ตรงกับ virtual drive `P:\` (ห้ามใช้ `subst` หรือ NTFS junction กับ Expo autolinking)
  2. [รอบที่ 2 — Partial ⚠️] ใช้ Gradle `--init-script` (`androidComponents.finalizeDsl`, เขียนแบบ ASCII ไม่มี BOM) ย้าย `buildStagingDirectory` ไปที่ `%USERPROFILE%\.c\<shortName>` → ทำให้ `:react-native-worklets` และไลบรารีทั้งหมดผ่าน 517 tasks แต่ `:app:buildCMakeRelWithDebInfo` ยังติด `Filename longer than 260 characters` จากพาธสัมพัทธ์ `rnreanimated_autolinked_build/.../C_/Users/AomNote/AppData/Local/PaiVate/build/.../ComponentDescriptors.cpp.o`
  3. [แนวทางหลักที่เสถียร 100%] เพิ่มเวิร์กโฟลว์ฟรี `.github/workflows/build-android-apk.yml` (`runs-on: ubuntu-latest`, Node 24, **JDK 21** ตรงกับ Gradle 9.4.1 / AGP 9, `-PreactNativeArchitectures=arm64-v8a,armeabi-v7a`) เพื่อบิลด์ Release `.apk` บน Linux ที่ไม่มีข้อจำกัด Windows `MAX_PATH` *(หมายเหตุ: ถ้าต้องการบิลด์บนเครื่อง Windows โดยตรง ต้องย้ายโฟลเดอร์ build cache ไปพาธสั้นจริงเช่น `C:\pv` ไม่ใช่ `%LOCALAPPDATA%\PaiVate\build`)*
- **ผลลัพธ์:** GitHub Actions Android Run #1 (`46441814849`) ผ่านทุกขั้นตอนใน 12 นาที 14 วินาที ได้ Artifact `PaiVate-Android-v1.0.0-apk` (17.45 MB) พร้อมติดตั้งบน TCL 60R 5G, Android ทั่วไป และกล่อง AION V AI Box! (และ iOS Run #3 `46442189248` ก็ผ่าน 100% ได้ `PaiVate-iOS-v1.0.0-unsigned-ipa` 10.12 MB!)

---

### BUG-022 — [P0 Play Policy & Private Leak] ส่งโดเมนที่เข้าชมออกไปยัง Google Favicon API (`google.com/s2/favicons`) แม้ในโหมด Private
- **วันที่ / AI:** 2026-12-01 · Gemini (Antigravity)
- **ไฟล์ที่เกี่ยวข้อง:** `src/utils/urlHelper.ts`, `src/utils/siteIcon.ts`, `src/components/SiteIcon.tsx`, `src/store/useTabsStore.ts`, `src/store/useHistoryStore.ts`, `src/store/useBookmarksStore.ts`, `src/components/TabSwitcherModal.tsx`, `src/screens/HistoryScreen.tsx`, `src/screens/BookmarksScreen.tsx`, `src/components/SpeedDial.tsx`, `src/components/SplitAppPickerModal.tsx`
- **สถานะ:** `Resolved ✅` (`v1.1.1`)
- **อาการ & สาเหตุ:** ตรวจพบจาก `play-policy-insights` (Google Official Compliance Audit) ว่า `getFaviconUrl()` สร้าง URL `https://www.google.com/s2/favicons?sz=64&domain=...` ให้กับทุกแท็บ (รวมถึง `isPrivate: true`), ประวัติการเข้าชม และบุ๊กมาร์ก ทำให้ `<Image>` ยิง HTTPS ออกนอกเครื่องส่งชื่อโดเมนไปหา Google อัตโนมัติโดยไม่มีคำยินยอม ขัดทั้ง Google Play Prominent Disclosure Policy และกฎ Private Mode Isolation
- **วิธีที่แก้ไขไปแล้ว:**
  1. ยกเลิกการเรียก `google.com/s2/favicons` ถาวร (`getFaviconUrl()` คืน `undefined`)
  2. สร้าง `src/utils/siteIcon.ts` + `src/components/SiteIcon.tsx` แสดง Brand/Monogram badge แบบ Local 100% ออฟไลน์ (0 network requests; โหมด Private แสดงไอคอนโล่ม่วง) และเปลี่ยนทุกจอมาใช้ `<SiteIcon />`
  3. เพิ่ม `onRehydrateStorage` ล้างค่า `faviconUrl` เก่าใน `useTabsStore`, `useHistoryStore`, `useBookmarksStore`
- **ผลลัพธ์:** ปิดรอยรั่วโดเมน 100% ทั้ง Normal และ Private Mode และผ่าน unit test `tests/core.test.mjs` (`21/21`)

---

### BUG-023 — [P1 Play Policy & Private Leak] ขอสิทธิ์ GPS ทันทีโดยไม่มี Prominent In-App Disclosure + ลืมปิด `geolocationEnabled` ในโหมด Private ของจอ 1 (Split Screen)
- **วันที่ / AI:** 2026-12-01 · Gemini (Antigravity)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/SplitMapsPane.tsx`, `src/components/BrowserView.tsx`, `src/i18n/translations.ts`
- **สถานะ:** `Resolved ✅` (`2026.1201.0712`)
- **อาการ & สาเหตุ:** ตรวจพบจาก `play-policy-insights` ว่า `SplitMapsPane.tsx` เรียก `PermissionsAndroid.requestMultiple` ทันทีใน `useEffect` โดยไม่มีหน้าแจ้งเตือนอธิบายวัตถุประสงค์ล่วงหน้า (Prominent Disclosure) และเปิด `geolocationEnabled` เกินขอบเขต (เปิดใน Private Mode และเปิดกับเว็บที่ไม่ใช่แผนที่ในแท็บปกติ/`BrowserView`)
- **วิธีที่แก้ไขไปแล้ว:**
  1. เพิ่ม Modal Prominent In-App Disclosure 3 ภาษา (`th`/`en`/`zh`) แสดงอธิบายชัดเจนก่อนเรียก `PermissionsAndroid.requestMultiple` และเรียกเฉพาะเมื่อผู้ใช้กดปุ่มยินยอมเท่านั้น
  2. จำกัด `geolocationEnabled` เฉพาะขอบเขตที่เปิดเผยในคำชี้แจงเท่านั้น (`!isPrivate && isMapsContext` ใน `SplitMapsPane.tsx` โดยอ้างอิง `liveUrl` จริง และ `!tab.isPrivate && containFullscreen && isGoogleMapsUrl(tab.url)` ใน `BrowserView.tsx`) และข้ามการขอสิทธิ์ Location ทั้งหมดในโหมด Private
- **ผลลัพธ์:** `tsc --noEmit` 0 errors, ผ่าน i18n parity 3 ภาษา

---

### BUG-024 — [P1 Manifest Hygiene] สิทธิ์ส่วนเกิน (`SYSTEM_ALERT_WINDOW`, `READ/WRITE_EXTERNAL_STORAGE`) หลุดเข้ามาใน Release APK
- **วันที่ / AI:** 2026-12-01 · Gemini (Antigravity)
- **ไฟล์ที่เกี่ยวข้อง:** `app.json`, `tests/core.test.mjs`
- **สถานะ:** `Resolved ✅` (`v1.1.1`)
- **อาการ & สาเหตุ:** ตรวจจาก `aapt2 dump badging` และ `play-policy-insights` พบสิทธิ์ `SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` ติดมาจาก transitive React Native/Expo template ทั้งที่ PaiVate ไม่ได้ใช้งาน
- **วิธีที่แก้ไขไปแล้ว:** เพิ่ม `expo.android.blockedPermissions` ตัดทั้ง 3 สิทธิ์ใน `app.json` + เพิ่ม unit test ยืนยัน
- **ผลลัพธ์:** รัน `npx expo prebuild --platform android --clean` ยืนยันทั้ง 3 สิทธิ์ได้ `tools:node="remove"` เรียบร้อย

---

### BUG-025 — [P1 Live Android QA] ป๊อปอัป Google Maps ไทยบน Android (`ใช้เว็บต่อไป`) ไม่ยอมปิดอัตโนมัติ
- **วันที่ / AI:** 2026-12-01 · Gemini (Antigravity)
- **ไฟล์ที่เกี่ยวข้อง:** `src/utils/mapsHelper.ts`, `tests/core.test.mjs`
- **สถานะ:** `Resolved ✅` (`v1.1.1`)
- **อาการ & สาเหตุ:** ทดสอบจริงบน TCL 60R 5G (Android 15) พบ Google Maps ภาษาไทยแสดงปุ่ม **`ใช้เว็บต่อไป`** แต่ `STAY_ON_WEB_LABELS` ใน `mapsHelper.ts` ใส่ไว้เฉพาะ `'ใช้เว็บต่อ'` (ขาดคำว่า `ไป`) และตรวจแบบ exact match
- **วิธีที่แก้ไขไปแล้ว:** เพิ่ม `'ใช้เว็บต่อไป'`, `'ดำเนินการต่อในเว็บ'`, `'Continue on web'`, `'Use web version'`, `'继续使用网页'` ใน `STAY_ON_WEB_LABELS` + เพิ่ม unit test
- **ผลลัพธ์:** `MAPS_DISMISS_APP_PROMPT_JS` syntax check และ unit tests ผ่านครบ

---

### BUG-026 — [P2 Live QA Copy & UX] ข้อความโควต้าซ้อนคำ (`เหลือ หมดเวลาวันนี้`) + ปุ่มสมัคร VIP หล่นเลยขอบจอบน `720×1600`
- **วันที่ / AI:** 2026-12-01 · Gemini (Antigravity)
- **ไฟล์ที่เกี่ยวข้อง:** `src/utils/dailyQuota.ts`, `src/screens/SettingsScreen.tsx`, `src/components/SpeedDial.tsx`, `src/components/PaywallModal.tsx`, `tests/core.test.mjs`
- **สถานะ:** `Resolved ✅` (`v1.1.1`)
- **อาการ & สาเหตุ:** ทดสอบจริงบน TCL 60R 5G พบ (1) เมื่อโควต้าเหลือ 0 แสดงข้อความซ้อน `"เหลือ หมดเวลาวันนี้"` / `"剩余 今日已用完"` / `"Left 0m left"` และ (2) เมื่อล็อกโควต้าบนจอ `720×1600` ปุ่มหลัก `"สมัคร VIP ตอนนี้"` หล่นใต้ขอบจอต้องเลื่อนลง
- **วิธีที่แก้ไขไปแล้ว:**
  1. เพิ่ม `formatRemainingQuotaWithPrefix()` ใน `dailyQuota.ts` ละคำนำหน้าเมื่อโควต้าเป็น 0 และเปลี่ยนอังกฤษเป็น `'Limit reached'`, อัปเดต `SettingsScreen.tsx` & `SpeedDial.tsx`
  2. ย้ายปุ่ม CTA หลัก + ปุ่มกู้คืนการซื้อใน `PaywallModal.tsx` ออกมาเป็น Sticky Footer ด้านล่างนอก `ScrollView`
- **ผลลัพธ์:** `tsc --noEmit` 0 errors, unit tests `21/21` ผ่าน

---

### BUG-027 — [Tooling] `scripts/bump-version.ps1` แทนค่า `versionCode` พลาดเป็น `$13` เมื่อเลขเวอร์ชันเป็นตัวเลข
- **วันที่ / AI:** 2026-12-01 · Gemini (Antigravity)
- **ไฟล์ที่เกี่ยวข้อง:** `scripts/bump-version.ps1`, `app.json`
- **สถานะ:** `Resolved ✅`
- **อาการ & สาเหตุ:** PowerShell regex replacement `` "`$1$nextVersionCode" `` ถูกตีความเป็น backreference group `$13` แทน group `$1` ต่อด้วยเลข `3` ทำให้ `app.json` พังตอน `expo prebuild`
- **วิธีที่แก้ไขไปแล้ว:** เปลี่ยนทุก group เป็นแบบมีปีกกา `` "`${1}$nextVersionCode" `` และเพิ่ม `ConvertFrom-Json` ตรวจสอบความถูกต้องของ JSON ก่อนเขียนไฟล์เสมอ
- **ผลลัพธ์:** `app.json` (`v1.1.1`, `versionCode: 3`, `buildNumber: "3"`) และ `expo prebuild` ผ่าน 100%

---

## Audit 2026-12-01 โดย Claude Code (Opus 5.5) — ตรวจโค้ดที่เพิ่มหลัง `d344146` (76 ไฟล์)

### BUG-028 — Android `intent://` fallback ไม่โหลด / จอ 1 รีโหลดกลับหน้าเริ่มต้น (source ถูก revert ทันที)
- **วันที่ / AI:** 2026-12-01 · Claude Code (Opus 5.5)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/BrowserView.tsx`, `src/components/SplitMapsPane.tsx`
- **สถานะ:** `Needs Retest 🔄` (ตรวจแบบ static · `tsc` + `npm test` ผ่าน)
- **อาการ & สาเหตุ:** ตอนเจอ `intent://` / Google Maps `load_fallback` โค้ดสั่ง `setSource(fallbackUrl)` พร้อม `reportedUrlRef.current = null` แต่บล็อก sync ระหว่าง render (`tab.url !== source.uri && tab.url !== reportedUrlRef.current` · จอ 1 ใช้ `url` prop) เป็นจริงทันทีใน render ถัดไป → `setSource` กลับไปค่าเดิม
  - จอ 2 (`BrowserView`): fallback **ไม่เคยโหลด** (source กลับเป็นค่าเดิม = ไม่มีอะไรเกิดขึ้น)
  - จอ 1 (`SplitMapsPane`): source กลับเป็น `url` prop (เช่นหน้าแรก Google Maps) → **หน้ารีโหลดกลับจุดเริ่มต้น** · ปุ่มรีโหลดหลังหน้า Error ก็โดนแบบเดียวกัน
- **วิธีที่แก้ไขไปแล้ว:**
  1. `BrowserView`: ใน 2 จุด fallback ตั้ง `reportedUrlRef.current = tab.url` (แทน `null`) → เงื่อนไข sync เป็นเท็จ ไม่ revert
  2. `SplitMapsPane`: เพิ่ม `appliedUrlRef` = `url` prop ล่าสุดที่ใช้ไปแล้ว · sync เฉพาะเมื่อ prop **เปลี่ยนจริง** (`url !== appliedUrlRef.current`) · การนำทางภายใน (fallback / retry) ไม่ถูกทับ · ลบ `reportedUrlRef.current = null` ในจุด fallback
- **ผลลัพธ์:** `tsc` 0 errors · รอทดสอบบน Android (TCL 60R 5G): ลิงก์ที่เด้ง `intent://` ต้องเปิดหน้า fallback ในจอเดิม และจอ 1 ต้องไม่กลับหน้าเริ่มต้นเอง
- **ข้อควรระวัง:** ทุกครั้งที่ `setSource` ภายใน component ต้องคิดถึงบล็อก sync ระหว่าง render ด้วย (บทเรียนเดียวกับ BUG-004)

### BUG-029 — [VIP] ซื้อแบบ Sandbox (ฟรี) ได้ `lifetime` ถาวร และจะยังเป็น VIP หลังเปิด `PAYWALL_ENABLED`
- **วันที่ / AI:** 2026-12-01 · Claude Code (Opus 5.5)
- **ไฟล์ที่เกี่ยวข้อง:** `src/utils/premium.ts` (`isEntitlementActive`), `src/services/billingService.ts`, `src/store/useSubscriptionStore.ts`
- **สถานะ:** `Resolved ✅` (ตรวจแบบ static)
- **อาการ & สาเหตุ:** Phase 1 `purchaseVipPlan()` มอบ entitlement `source: 'sandbox'` ให้ทุกคนที่กดซื้อในหน้า Paywall (เปิด Sandbox ได้จาก Settings ในแอปที่แจกจริง) และบันทึกลง SecureStore · `isEntitlementActive` คืน `true` เสมอสำหรับ `plan: 'lifetime'` → พอ Phase 2 เปิดเก็บเงินจริง ผู้ใช้ที่เคยลอง Sandbox จะได้ **VIP ตลอดชีพฟรี**
- **วิธีที่แก้ไขไปแล้ว:** `isEntitlementActive` คืน `false` เมื่อ `PAYWALL_ENABLED && entitlement.source === 'sandbox'`
- **ผลลัพธ์:** ไม่กระทบ Phase 1 (PAYWALL_ENABLED = false) · Phase 2: sandbox entitlement ใช้ไม่ได้อัตโนมัติ

### BUG-030 — [VIP] โควต้า 1 ชม./วัน ล็อกค้างข้ามวัน (ไม่รีเซ็ตเที่ยงคืน / เปิดแอปวันใหม่ตอนออฟไลน์)
- **วันที่ / AI:** 2026-12-01 · Claude Code (Opus 5.5)
- **ไฟล์ที่เกี่ยวข้อง:** `src/hooks/useDailyQuotaTimer.ts`, `tests/core.test.mjs`
- **สถานะ:** `Resolved ✅` (unit test ใหม่ผ่าน)
- **อาการ & สาเหตุ:** ticker ใน `useDailyQuotaTimer` `return` ทันทีเมื่อ `isQuotaLocked` และ ticker เป็นตัวเดียว (นอกจาก `syncServerClock` ที่ต้องออนไลน์) ที่เรียก `advanceDailyQuota` เพื่อขึ้นวันใหม่ → ถ้าเปิดแอปค้างข้ามเที่ยงคืน หรือเปิดแอปวันใหม่ตอนไม่มีเน็ต ผู้ใช้ฟรีจะถูกล็อกต่อจนกว่าจะพับแอปลงพื้นหลังแล้วกลับมา
- **วิธีที่แก้ไขไปแล้ว:** ticker ไม่หยุดตอนล็อก แต่ส่ง `tickUsage(0, now)` (นับ 0 วินาที แค่เช็กวันใหม่) ทุก 5 วิ + เช็กทันทีตอน effect เริ่ม · เพิ่ม unit test "unlocks next day with a 0-second tick while locked, offline"
- **ผลลัพธ์:** `npm test` 22/22 ผ่าน

### BUG-031 — [Tooling] `npm test` ในโฟลเดอร์ build cache ผ่านแบบหลอก (พบ 0 tests)
- **วันที่ / AI:** 2026-12-01 · Claude Code (Opus 5.5) / แก้โดย Gemini (Antigravity)
- **ไฟล์ที่เกี่ยวข้อง:** `scripts/sync-build.ps1`
- **สถานะ:** `Resolved ✅`
- **อาการ & สาเหตุ:** `sync-build.ps1` ไม่ซิงก์โฟลเดอร์ `tests/` ไป `%LOCALAPPDATA%\PaiVate\build` → รัน `npm test` ที่นั่นได้ `tests 0 · pass 0 · fail 0` exit 0 (ดูเหมือนผ่าน)
- **วิธีที่แก้ไขไปแล้ว:** เพิ่ม `Sync-Directory -RelativeName "tests"` ใน `scripts/sync-build.ps1` ให้ซิงก์ `tests/` เข้า local build cache ทุกครั้ง

### BUG-032 — [Tooling] Google Drive สร้าง `desktop.ini` ใน `.git/refs` → git `badRefContent` / `fatal: bad object refs/desktop.ini`
- **วันที่ / AI:** 2026-12-01 · Claude Code (Opus 5.5)
- **ไฟล์ที่เกี่ยวข้อง:** `.git/refs/**/desktop.ini` (ไม่ใช่โค้ด)
- **สถานะ:** `Partial ⚠️` (ลบแล้ว แต่ Google Drive อาจสร้างใหม่)
- **อาการ & สาเหตุ:** หลัง `git commit` ขึ้น `fatal: bad object refs/desktop.ini` และ `geometric-repack failed` · `git fsck` แจ้ง `badRefContent` 5 ไฟล์ — Google Drive for Desktop วางไฟล์ตั้งค่าไอคอนโฟลเดอร์ `desktop.ini` ในทุกโฟลเดอร์ รวมถึงใน `.git/refs/` ซึ่ง git อ่านเป็น ref
- **วิธีที่แก้ไขไปแล้ว:** ลบ `desktop.ini` เฉพาะใน `.git/refs/` (`find .git/refs -name desktop.ini -delete`) → `git fsck` ไม่มี `badRefContent` แล้ว · commit ไม่เสียหาย
- **ข้อควรระวัง:** ถ้าเจออีกให้รันคำสั่งเดิม · ทางแก้ถาวร (ต้องให้เจ้าของตัดสินใจ): ย้าย repo ออกจาก Google Drive หรือตั้ง Drive ไม่ให้ซิงก์โฟลเดอร์ `.git`

### BUG-033 — [Tooling] `deploy-download-site.ps1` ไม่ล้าง APK เก่าใน `downloads/` (อัปไฟล์เก่าขึ้น Vercel สะสม)
- **วันที่ / AI:** 2026-12-01 · Claude Code (Opus 5.5)
- **ไฟล์ที่เกี่ยวข้อง:** `scripts/deploy-download-site.ps1`
- **สถานะ:** `Resolved ✅`
- **อาการ & สาเหตุ:** โฟลเดอร์ staging `%LOCALAPPDATA%\PaiVate\download-site\downloads` มี APK `0741`, `2143`, `2211` ค้างพร้อมกัน → deploy อัปทุกไฟล์ (~42 MB ต่อไฟล์) · คำสั่ง `Remove-Item -LiteralPath (Join-Path $DownloadsDir "*")` ไม่ทำงาน เพราะ `-LiteralPath` ไม่ขยาย wildcard `*` (มองหาไฟล์ชื่อ `*` จริง ๆ) และ `-ErrorAction SilentlyContinue` กลบ error
- **วิธีที่แก้ไขไปแล้ว:** เปลี่ยนเป็น `Get-ChildItem -LiteralPath $DownloadsDir -File | Remove-Item -Force` · ครั้งนี้ลบ APK เก่าด้วยมือแล้ว deploy ใหม่ (live เหลือ `PaiVate-v2026.1201.2211-android.apk` + `PaiVate-v1.0.0-unsigned.ipa`)
- **ผลลัพธ์:** หน้า `https://paivate.vercel.app` แสดง `v2026.1201.2211 (Build #11)` · ลิงก์ APK 200 (44,588,594 ไบต์)
- **ข้อควรระวัง:** ห้ามต่อท้ายคำสั่ง deploy ด้วย `| Select-Object -First N` — PowerShell หยุด pipeline แล้ว vercel ถูกตัดกลางการอัปโหลด (เกิดกับ Claude รอบนี้ ทำให้ deploy ครั้งแรกไม่ขึ้น ไม่ใช่บั๊กของสคริปต์)

### BUG-034 — [Android] ช่อง URL กลับมาโฟกัสเองหลังกด Enter แล้วข้อความปนกัน (`tps://paivate-qa-teexample.comt.invalid`)
- **วันที่ / AI:** 2026-12-02 · Claude Code (Opus 5.5) — พบระหว่าง QA ผ่าน ADB บน TCL 60R 5G (`v2026.1201.2211`)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/AddressBar.tsx`
- **สถานะ:** `Resolved ✅` (ทดสอบผ่าน ADB บน TCL `2026.1202.2007`: URL ที่โหลดไม่ได้ → Enter → `example.com` → Enter ช่องแสดง `example.com` ไม่ไฮไลต์ค้าง)
- **อาการ & สาเหตุ:** หลังพิมพ์ URL แล้วกด Enter ในจังหวะที่หน้าเว็บสลับกับหน้า Error (โหลดไม่ได้ → โหลดได้ หรือกลับกัน) ช่อง URL กลับมาโฟกัสเองโดยไม่มีคีย์บอร์ด (ขอบเขียว + ข้อความถูกไฮไลต์ทั้งหมด) และ `handleFocus` เขียน URL เก่าทับข้อความที่กำลังพิมพ์ → ข้อความในช่องปนกัน (หน้าเว็บที่โหลดถูกต้อง แต่ช่องแสดงผิด) · สาเหตุ: Android ย้ายโฟกัสไปที่ view แรกที่โฟกัสได้ (EditText ของ AddressBar) เมื่อ view ที่ถือโฟกัสอยู่ถูกถอดออก (WebView ↔ error view) · `handleSubmit` ไม่ได้ `blur()` ช่องจริง แค่ตั้ง state
- **วิธีที่แก้ไขไปแล้ว:**
  1. `handleSubmit` เรียก `inputRef.current.blur()` + `Keyboard.dismiss()`
  2. Android: รับโฟกัสเฉพาะเมื่อมี `onTouchStart` บนช่องภายใน 1.5 วินาที (`USER_FOCUS_WINDOW_MS`) — โฟกัสที่ Android คืนให้เองถูก `blur()` ทิ้ง ไม่เขียนทับข้อความ
- **ผลลัพธ์:** `tsc` 0 errors · รอทดสอบ: พิมพ์ URL ที่โหลดไม่ได้ → Enter → พิมพ์ URL ที่ใช้ได้ → Enter ช่องต้องแสดงโดเมนใหม่ ไม่ไฮไลต์ค้าง
- **ข้อควรระวัง:** ถ้าในอนาคตต้องเลื่อนโฟกัสด้วยปุ่ม/ลูกบิด (D-pad, จอรถ) ต้องเพิ่มเงื่อนไขให้โฟกัสจากคีย์บอร์ดผ่านได้ด้วย · เครื่องมือ QA: ใน Git Bash ต้อง `export MSYS_NO_PATHCONV=1` ก่อนใช้ `adb shell input text "https://…"` / `uiautomator dump /sdcard/…` ไม่งั้นพาธถูกแปลงจนพิมพ์ URL ผิด (ทำให้ได้ `ERR_UNKNOWN_URL_SCHEME` หลอก)

### BUG-035 — [Android · Split Screen] YouTube ในจอ 2 หยุดเล่นเอง (เล่นได้ ~5–10 วินาที) และหยุดทันทีตอนกดเข้าโหมดแบ่งจอ
- **วันที่ / AI:** 2026-12-02 · Claude Code (Opus 5.5) — QA ผ่าน ADB บน TCL 60R 5G (`2026.1202.2007`)
- **ไฟล์ที่เกี่ยวข้อง:** ยังไม่ระบุ (`src/screens/MainBrowserScreen.tsx`, `src/components/BrowserView.tsx`, `src/components/SplitMapsPane.tsx`, `src/utils/fullscreenHelper.ts` เป็นผู้ต้องสงสัย)
- **สถานะ:** `Closed — feature removed` (เจ้าของตัดโหมดแบ่ง 2 จอออกทั้งหมด 2026-12-02, `2026.1203.0000`) · ถ้านำแบ่งจอกลับมา ให้เริ่มจากหลักฐานด้านล่าง
- **หลักฐาน (จาก `dumpsys audio` + `logcat`):**
  1. **ไม่แบ่งจอ:** YouTube (`m.youtube.com/watch?v=dQw4w9WgXcQ`) เล่นต่อเนื่อง 86 วินาที (21:26:49 → 21:28:15) ✅
  2. **กดเข้าโหมดแบ่งจอระหว่างเล่น:** เสียงหยุดทันที (21:28:15)
  3. **แบ่งจอ (จอ 1 = Google Maps เว็บ) แตะเล่นครั้งเดียว ไม่แตะอะไรต่อ:** player เริ่ม 21:25:49.86 → หยุด 21:26:00.5 · วิดีโอค้างที่ปุ่ม ▶ (ถูก **pause** ไม่ใช่แค่เสียงหาย)
  4. ไม่มี `requestAudioFocus`/focus loss จากแอปอื่นในช่วงนั้น → การหยุดมาจากในหน้าเว็บ/WebView ไม่ใช่ระบบ Android
  5. สคริปต์ที่เราฉีด (`mediaHelper`, `fullscreenHelper`, `pageHelper`) ไม่มีโค้ดสั่ง `pause()` หรือ timer ~10 วินาที
- **ยังไม่ได้ทดสอบให้ชัด:** จอ 1 เป็นเว็บที่ไม่ใช่ Maps (ทดลองครั้งหนึ่งแต่การแตะของ ADB ไปโดนแถบเวลา YouTube ผลใช้ไม่ได้) · iPhone (เคยเล่นในแบ่งจอได้นานตาม BUG-007)
- **ขั้นต่อไป:** ทำ build ที่เปิด WebView debugging (`webviewDebuggingEnabled`) หรือ dev build เพื่อดู `pause` event + stack ผ่าน `chrome://inspect` · ทดสอบจอ 1 = `about:blank`/example.com · ห้ามเดา
- **ข้อควรระวังเครื่องมือ QA:** แตะกลางวิดีโอ YouTube มือถือ = โชว์/ซ่อนปุ่ม หรือ เล่น/หยุด แล้วแต่สถานะ · แตะแถว y≈1267 (บน TCL แบ่งจอ) = แถบเวลา (seek) → วัดสถานะด้วย `dumpsys audio` ดีกว่าแตะ

### BUG-036 — [Android] "เปิดแอป Google Maps" จากหน้าต่าง Start เปิด Maps **เต็มจอ** แทนที่จะแบ่งจอข้าง PaiVate
- **วันที่ / AI:** 2026-12-02 · Claude Code (Opus 5.5) — QA บน TCL (`2026.1202.2007`)
- **ไฟล์ที่เกี่ยวข้อง:** `modules/paivate-split-launcher/android/.../PaiVateSplitLauncherModule.kt` (`launchAdjacentUri`)
- **สถานะ:** `Closed — feature removed` (เจ้าของตัด Maps / แบ่ง 2 จอ / GAC ออก 2026-12-02 ก่อนได้ทดสอบรอบ 4 · native module `paivate-split-launcher` ถูกลบ)
- **อาการ & สาเหตุ:** Maps เปิดพร้อมเส้นทางเดิมและเสียงนำทางถูกต้อง (`USAGE_ASSISTANCE_NAVIGATION_GUIDANCE` เล่น 21:24:12) แต่เต็มจอ · `launchAdjacentUri` ใส่แค่ `NEW_TASK | LAUNCH_ADJACENT` → Android ใช้ task เดิมของ Maps (t78 ที่เปิดไว้ก่อน) แล้วดึงขึ้นมาเต็มจอ · ส่วน `launchAdjacentApp` (ปุ่ม "แอป Google Maps 2 จอ") ที่ใส่ `MULTIPLE_TASK` ด้วยเปิดข้างกันได้จริง
- **วิธีที่แก้ไขไปแล้ว:**
  1. [รอบ 1 — Failed ❌ `2026.1202.2133`] เพิ่ม `FLAG_ACTIVITY_MULTIPLE_TASK` → ทดสอบบน TCL ยังเต็มจอ (`dumpsys activity`: Task #78 ของ Maps `mode=fullscreen`) · Maps เป็น single-task จึงไม่สร้าง task ใหม่ และ VIEW intent ผ่านตัวรับลิงก์ (dispatcher) ที่เปิดหน้าแผนที่ต่อโดยไม่ส่ง `LAUNCH_ADJACENT`
  2. [รอบ 2 — `2026.1202.2208`] 2 ขั้น: เปิด **launcher intent** ของ Maps แบบ adjacent ก่อน (แบบเดียวกับ `launchAdjacentApp` ที่ทดสอบแล้วว่าแบ่งจอได้ — ย้าย task เดิมเข้าจอข้าง ๆ) → รอ 900 ms → ส่ง VIEW intent (เส้นทาง) เข้า task ที่แบ่งจออยู่แล้ว
  3. [รอบ 3 — `2026.1202.2257`] ทดสอบรอบ 2 บน TCL (`2026.1202.2208`) ยังเต็มจอ แต่ปุ่ม "แอป Google Maps 2 จอ" ในหน้าเลือกแอป (native call เดียวกัน, task #78 เดิม) ได้ `mode=multi-window` ✅ → ตัวแปรที่ต่างคือ **ถูกเรียกจาก `Alert` onPress ขณะ AlertDialog ยังถือ window focus** และ PaiVate ปิด split ของตัวเอง *หลัง* launch · แก้: `onClose()` ก่อน แล้ว `setTimeout(SIDE_BY_SIDE_LAUNCH_DELAY_MS = 400)` ค่อย `openMapsUrlSideBySide` (ทั้ง `SplitMapsPane` และ `BrowserView`) — ลำดับเดียวกับปุ่มที่ใช้ได้
  4. [รอบ 4 — `2026.1202.2314`] รอบ 3 (`2026.1202.2257`) ยังเต็มจอ · **logcat ชี้สาเหตุจริง:** ลิงก์ "เริ่มต้น" ของ Maps เว็บเป็น `https://secure…` (dynamic link) → แอป Maps resolve ไม่ได้ → โค้ดตก fallback `setPackage(null)` จึง **ข้ามขั้น launcher adjacent ทั้งหมด** → `START … cmp=com.google.android.gms/.dynamiclinks.appinvite.AppInviteAcceptInvitationActivity` → GMS เปิด `MapsActivity` แบบ `LAUNCH_SINGLE_TASK` เต็มจอ · แก้: ขั้นที่ 1 ใช้ launcher ของ `packageName` ที่ต้องการ (Maps) **เสมอ** ไม่ขึ้นกับว่าใคร resolve URL แล้วค่อยส่ง VIEW ตามไป
- **บทเรียน:** อ่าน `logcat` (`ActivityTaskManager START u0 … cmp=`) ก่อนเดา — 3 รอบแรกแก้ผิดจุดเพราะไม่ได้ดูว่า intent ไปถึง activity ไหน
- **ผลลัพธ์:** รอ APK ใหม่ทดสอบ · ห้ามกลับไปใช้แค่ `MULTIPLE_TASK` (รอบ 1 ไม่ได้ผล) · หมายเหตุ: Maps ขึ้นหน้า "ขอต้อนรับสู่การนำทาง" ครั้งแรกครั้งเดียว ผู้ใช้ต้องกด "ตกลง" เอง

### BUG-037 — [UI · Paywall] การ์ดแพ็กเกจใน `PaywallModal` แสดงราคาเงินบาทเก่า (`฿349` / `฿99`) ไม่ตรงกับปุ่ม CTA (`$10`) และข้อความกฎหมาย (`$3/month` / `$10`)
- **วันที่ / AI:** 2026-12-10 · Gemini (Antigravity) — พบระหว่าง QA ละเอียดผ่าน ADB บน TCL 60R 5G (`v2026.1209.2350`, Build `#37`)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/PaywallModal.tsx`
- **สถานะ:** `Resolved ✅` (`v2026.1210.0704`, Build `#38`)
- **อาการ & สาเหตุ:** ปุ่ม CTA แสดง `Unlock VIP Now · $10` และข้อความกฎหมายแสดง `$3/month` / `$10` ถูกต้องแล้ว แต่ตัวเลขราคาบนการ์ด 2 ใบยังดึง `item.priceDisplayThb` (`฿349` / `฿99`) มาแสดงแทน `item.priceDisplayUsd` (`$10` / `$3`) และความสูงการ์ดในหน้า 720×1600 ตัดข้อความคำอธิบายเสริม (`Cancel anytime`) ด้านล่างของการ์ด Monthly
- **วิธีที่แก้ไขไปแล้ว:** เปลี่ยนราคาบนการ์ดทั้ง 2 ใบเป็น `item.priceDisplayUsd` (`$10` / `$3`) ให้ตรงกับปุ่ม CTA และข้อความกฎหมาย พร้อมกระชับ `scrollContent` padding/gap (`16`/`12`) ให้เห็นข้อความ `Cancel anytime` ครบ

### BUG-038 — [UI · Paywall] โลโก้ PV ด้านบนหน้า `PaywallModal` เป็นสี่เหลี่ยมมุมแหลม
- **วันที่ / AI:** 2026-12-10 · Gemini (Antigravity) — พบระหว่าง QA บน TCL 60R 5G (`v2026.1209.2350`, Build `#37`)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/PaywallModal.tsx`
- **สถานะ:** `Resolved ✅` (`v2026.1210.0704`, Build `#38`)
- **อาการ & สาเหตุ:** รูป `APP_LOGO` (`splash-icon.png`) ด้านบนหน้า Paywall ไม่มี `borderRadius` จึงแสดงเป็นขอบสี่เหลี่ยมมุมแหลม ต่างจากหน้า `SpeedDial` ที่ตัดมุมโค้งมน
- **วิธีที่แก้ไขไปแล้ว:** เพิ่ม `borderRadius: 16` ที่ `styles.heroLogo` ใน `src/components/PaywallModal.tsx`

### BUG-039 — [Android · Car Landscape Light Mode] การ์ดโปร่งแสงใน `SpeedDial` เกิดเงาสี่เหลี่ยมซ้อนด้านในหลังไอคอน
- **วันที่ / AI:** 2026-12-10 · Gemini (Antigravity) — พบระหว่าง QA บน TCL 60R 5G (`v2026.1209.2350`, Build `#37`, 1600×720 Light theme)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/SpeedDial.tsx`
- **สถานะ:** `Resolved ✅` (`v2026.1210.0704`, Build `#38`)
- **อาการ & สาเหตุ:** ใน Car Landscape โหมดสว่าง การ์ดใช้พื้นหลังกึ่งโปร่งแสง (`rgba(255, 255, 255, 0.86)`) ร่วมกับ `elevation` บน Android ทำให้เอนจินเงา Android วาดกรอบเงาสี่เหลี่ยมซ้อนด้านในหลังไอคอน Chrome / Google / Bing
- **วิธีที่แก้ไขไปแล้ว:** ใช้พื้นหลังทึบ `theme.surface` ในโหมดสว่างของ `SpeedDial.tsx` (ยังคงพื้นหลังกระจกโปร่งแสง `rgba(255, 255, 255, 0.11)` โดยไม่มี `elevation` ในโหมดมืด)

### BUG-040 — [iOS CI · CocoaPods] `Build iOS Unsigned IPA` ล้มเหลวที่ขั้นตอน `Install CocoaPods` ด้วย exit code `31`
- **วันที่ / AI:** 2026-12-10 · Gemini (Antigravity) — พบใน GitHub Actions Run `#4` (`48444143537`, `macos-26`)
- **ไฟล์ที่เกี่ยวข้อง:** `plugins/withRevenueCatPods.js`, `app.json`
- **สถานะ:** `Resolved ✅` (ยืนยันบน GitHub Actions `Build iOS Unsigned IPA #8` ผ่าน 100% ใน 14m 43s ได้ไฟล์ `PaiVate-v2026.1210.0842-unsigned.ipa` 16.4 MB)
- **อาการ & สาเหตุ:** หลังติดตั้ง `react-native-purchases@12.1.0` ไฟล์ `RNPurchases.podspec` อ้างอิง `PurchasesHybridCommon 21.3.0` → `RevenueCat 5.106.0` แต่ CocoaPods trunk หยุดรับเวอร์ชันใหม่ก่อนหน้านั้น (trunk มีถึงแค่ `PurchasesHybridCommon 20.16.0` และไม่มี `RevenueCat 5.106.0`) ทำให้ `pod install --repo-update` ล้มเหลวทันทีด้วย exit code `31`
- **วิธีที่แก้ไขไปแล้ว:** สร้าง Expo Config Plugin `plugins/withRevenueCatPods.js` และผูกใน `app.json` เพื่อแทรก `:git` pod ของ `RevenueCat` (`5.106.0`) และ `PurchasesHybridCommon` (`21.3.0`) พร้อม `:modular_headers => true` ลงใน `ios/Podfile` อัตโนมัติระหว่าง `expo prebuild --platform ios`
- **ผลลัพธ์:** `tsc --noEmit` 0 errors · `npm test` 28/28 ผ่าน · รอเจ้าของกด **Run workflow → `main`** บน `Build iOS Unsigned IPA` เพื่อยืนยันบน `macos-26`

### BUG-041 — [Android · Now Playing] ปุ่ม "ถัดไป" ไม่มีทางขึ้นบน Android เพราะ WebView ไม่มี `navigator.mediaSession`
- **วันที่ / AI:** 2026-12-22 · Claude Code (Opus 5.6) — QA ผ่าน USB ADB บน TCL 60R 5G (`2026.1222.1917`, Build `#41`)
- **ไฟล์ที่เกี่ยวข้อง:** `src/core/media/nowPlaying.ts` (`MEDIA_SESSION_BRIDGE_JS`)
- **สถานะ:** `Resolved ✅` (แก้ใน `2026.1222.2319`, Build `#42`)
- **อาการ & สาเหตุ:** หน้า `googlechrome.github.io/samples/media-session/audio.html` แสดง "The Media Session API is not yet available" ใน PaiVate · bridge ดัก `setActionHandler` เฉพาะเมื่อมี `navigator.mediaSession` อยู่แล้ว → บน Android `canNext`/`canPrevious` เป็น false เสมอ และชื่อเพลง/ศิลปินใช้ได้แค่ `document.title`
- **วิธีที่แก้ไขไปแล้ว:** bridge สร้าง `navigator.mediaSession` + `MediaMetadata` แบบจำลองเมื่อ WebView ไม่มี (ไม่ทำบน YouTube) และรายงานใหม่เมื่อเว็บตั้ง handler/metadata
- **ผลลัพธ์:** `tsc` 0 errors · `npm test` 39/39 · ทดสอบบน TCL 60R 5G ผ่าน 2026-12-22 ด้วยหน้าตัวอย่าง Media Session ของ Google (ชื่อเพลงขึ้น, ถัดไปเปลี่ยนเพลงจริง, ป้าย Paused)

### BUG-042 — [Now Playing] ตัวเล่นที่สร้างนอก DOM (`new Audio()` / `createElement('audio')`) น่าจะไม่ถูกตรวจพบ
- **วันที่ / AI:** 2026-12-22 · Claude Code (Opus 5.6) — พบจากการอ่านโค้ดระหว่าง QA
- **ไฟล์ที่เกี่ยวข้อง:** `src/core/media/nowPlaying.ts` (`MEDIA_SESSION_BRIDGE_JS`)
- **สถานะ:** `Resolved ✅` (แก้ใน `2026.1222.2319`, Build `#42`)
- **อาการ & สาเหตุ:** bridge ฟัง event ที่ `document` และค้นด้วย `querySelectorAll('video, audio')` · element ที่ไม่ได้ต่อเข้า DOM ส่ง event มาไม่ถึง `document` และค้นไม่เจอ → การ์ดไม่ขึ้น (รูปแบบนี้พบได้ในเว็บเพลง)
- **วิธีที่แก้ไขไปแล้ว:** ครอบ `HTMLMediaElement.prototype.play` เพื่อติดตามตัวเล่นที่อยู่นอก DOM (ข้ามเสียงสั้นกว่า 5 วินาที, เก็บรายการสั้น ๆ) · หน้า YouTube ไม่ถูกแตะ
- **ผลลัพธ์:** `tsc` 0 errors · `npm test` 39/39 · ทดสอบบน TCL 60R 5G ผ่าน 2026-12-22 ด้วยหน้าตัวอย่าง Media Session ของ Google (ชื่อเพลงขึ้น, ถัดไปเปลี่ยนเพลงจริง, ป้าย Paused)

### BUG-043 — [UI · Now Playing] การ์ดยังเขียน "กำลังเล่น" ตอนหยุดชั่วคราว
- **วันที่ / AI:** 2026-12-22 · Claude Code (Opus 5.6) — QA บน TCL 60R 5G (`2026.1222.1917`)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/SpeedDial.tsx`, `src/i18n/translations.ts`
- **สถานะ:** `Resolved ✅` (แก้ใน `2026.1222.2319`, Build `#42`)
- **อาการ & สาเหตุ:** กดหยุดแล้วปุ่มเปลี่ยนเป็น ▶ ถูกต้อง แต่ป้ายยังเป็น `Now playing · plyr.io` เพราะใช้ `nowPlayingLabel` ค่าเดียวทุกสถานะ
- **วิธีที่แก้ไขไปแล้ว:** เพิ่ม `nowPlayingPaused` (หยุดชั่วคราว / Paused / 已暂停) แสดงเมื่อไม่ได้เล่นอยู่
- **ผลลัพธ์:** `tsc` 0 errors · `npm test` 39/39 · ทดสอบบน TCL 60R 5G ผ่าน 2026-12-22 ด้วยหน้าตัวอย่าง Media Session ของ Google (ชื่อเพลงขึ้น, ถัดไปเปลี่ยนเพลงจริง, ป้าย Paused)

### BUG-044 — [Android Auto] แตะปุ่มเล่น/ถัดไปบนจอรถแล้วไม่มีผล (ปุ่มพวงมาลัย / แถบแจ้งเตือนใช้ได้)
- **วันที่ / AI:** 2026-12-23 · Claude Code (Opus 5.6) — ทดสอบด้วย DHU 2.0 + TCL 60R 5G (`2026.1223.0626`, Build `#43`)
- **ไฟล์ที่เกี่ยวข้อง:** `modules/paivate-media-session/.../PaiVateMediaService.kt` (`onConnect`)
- **สถานะ:** `Resolved ✅` (แก้ใน `2026.1223.0722`, Build `#44`)
- **อาการ & สาเหตุ:** logcat: `MediaSessionLegacyStub: Calling play() omitted due to COMMAND_PLAY_PAUSE not being available` · Media3 1.11 ค่าเริ่มต้นของ `onConnect` ให้ผู้เชื่อมต่อที่ `isTrusted == false` (รวมถึง Android Auto บนเครื่องนี้) อ่านได้อย่างเดียว
- **วิธีที่แก้ไขไปแล้ว:** ผู้เชื่อมต่อที่ผ่าน `isAllowed()` ได้ `DEFAULT_PLAYER_COMMANDS` + `DEFAULT_SESSION_AND_LIBRARY_COMMANDS` (ตัดคำสั่งค้นหาออก เพราะไม่ได้ทำระบบค้นหา) · รายชื่ออื่นยังถูกปฏิเสธ
- **หมายเหตุ QA:** คำสั่ง `tap` ของ DHU สั้นเกินไปสำหรับปุ่มสื่อ → ใช้ `adb shell input -d <displayId ของ GhFacetBar/Dashboard> swipe x y x y 120` · อย่าใช้ `controller = true` ร่วมกับ `touch = false` นาน ๆ (DHU ค้าง)


### BUG-045 — [Android Auto] เลือกรายการ "เล่นล่าสุด" บนจอรถแล้วเพลงไม่เปลี่ยน (บางครั้งได้ บางครั้งไม่ได้)
- **วันที่ / AI:** 2026-12-23 · Claude Code (Opus 5.6) — ทดสอบด้วย DHU 2.0 + TCL 60R 5G (`2026.1223.0722`, Build `#44`)
- **ไฟล์ที่เกี่ยวข้อง:** `src/core/media/nowPlaying.ts`, `src/screens/MainBrowserScreen.tsx`, `modules/paivate-media-session/.../PageRunner.kt`, `MediaHub.kt`
- **สถานะ:** `Resolved ✅` (แก้ใน `2026.1223.0745`, Build `#46`)
- **อาการ & สาเหตุ:** คำสั่ง `playFromMediaId` ถึงแอปทุกครั้ง แต่หน้าเดิมเล่นต่อ · ตอนแอปอยู่เบื้องหลัง `FabricEventDispatcher.onHostPause` หยุดส่ง event การเปลี่ยนหน้าของ WebView → `tab.url` ค้างค่าเก่า → แอปคิดว่าหน้าที่เลือกเปิดอยู่แล้วจึงสั่งแค่ `play` และรายการล่าสุดจับชื่อเพลงคู่กับที่อยู่ผิด (สาเหตุนี้มาจากการอ่านโค้ด + พฤติกรรมที่ตรงกัน ยังไม่ได้ดู log ภายในแอป)
- **วิธีที่แก้ไขไปแล้ว:** สคริปต์ในหน้าเว็บส่ง `location.href` มากับสถานะการเล่น · ฝั่ง native เทียบ `webView.url` จริงก่อนตัดสินใจโหลดหรือเล่นต่อ · ระหว่างรอหน้าใหม่ ไม่ให้รายงานจากหน้าเก่ายกเลิกการเลือก
- **พบเพิ่ม:** กดหยุดบนจอรถระหว่างหน้าที่เลือกกำลังโหลด → หน้ากำลังเล่นหายทั้งหน้า · แก้ให้คงรายการไว้เป็นหยุดชั่วคราว กดเล่นแล้วเริ่มใหม่
- **ข้อควรระวัง:** ห้ามใช้ `tab.url` ตัดสินใจในโค้ดที่ทำงานตอนแอปอยู่เบื้องหลัง
- **ผลลัพธ์:** ทดสอบ Build `#46` บน DHU ขณะแอปอยู่เบื้องหลัง: สลับ Plyr ↔ หน้าเสียง MDN ผ่าน 3/3 · หยุดระหว่างโหลดแล้วรายการยังอยู่ กดเล่นแล้วเริ่มใหม่ ✅
- **ข้อจำกัดที่เหลือ:** หน้าที่ต้องกดปุ่มในเว็บเองก่อน (เช่นหน้าตัวอย่าง Media Session ของ Google) เลือกจากรถแล้วเล่นเองไม่ได้ · วิดีโอ (plyr.io) หยุดเองครั้งหนึ่งตอนกดออกจากแอป ต้องกดเล่นอีกครั้ง ยังไม่ได้หาสาเหตุ
- **หมายเหตุ QA:** คำสั่ง `tap` ของ DHU มาช้า/เพี้ยนกับแถวรายการ ให้ใช้ `input -d <displayId> swipe` เท่านั้น

### BUG-046 — [iOS CI] `Install CocoaPods` ล้มเหลว: `PurchasesHybridCommon` 21.3.0 ไม่ตรงกับที่ `react-native-purchases` 12.5.0 ต้องการ (22.2.0)
- **วันที่ / AI:** 2026-12-23 · Claude Code (Opus 5.6) — GitHub Actions run `51376662871` (ครั้งที่ 2)
- **ไฟล์ที่เกี่ยวข้อง:** `package.json`, `plugins/withRevenueCatPods.js`, `tests/core.test.mjs`
- **สถานะ:** `Resolved ✅` (iOS run `51381075906` ผ่าน ได้ IPA Build #50)
- **อาการ & สาเหตุ:** `package.json` เปิดช่วงเวอร์ชันไว้และ repo ไม่มี lockfile → CI ติดตั้ง 12.5.0 แต่ปลั๊กอินล็อก pod ไว้สำหรับ 12.1.0 (BUG-040)
- **วิธีที่แก้ไขไปแล้ว:** ล็อก `react-native-purchases` เป็น `12.1.0` ตายตัว + เพิ่มข้อทดสอบ · จะอัปเกรดต้องแก้แท็ก pod พร้อมกัน
- **หมายเหตุ:** run เดียวกันครั้งที่ 1 ล้มเหลวเพราะ GitHub ไม่มีเครื่อง macOS ว่าง (ไม่มี step ใดรัน) กด re-run ได้เลย

### BUG-047 — [UI · Android] กดปุ่มแถบล่างแล้วค้าง เมนูไม่เปิด (`2026.1224.0046`)
- **วันที่ / AI:** 2026-12-24 · Claude Code (Opus 5.6) — พบบน TCL 60R 5G (Build `#56`)
- **ไฟล์ที่เกี่ยวข้อง:** `src/components/BottomToolbar.tsx`, `src/components/ui.tsx`, `src/components/TabSwitcherModal.tsx`
- **สถานะ:** `Resolved ✅`
- **อาการ & สาเหตุ:** Android ทำมุมโค้งหายเมื่อเพิ่มสีพื้นให้ View ที่เดิมโปร่งใส รอบแรกแก้ด้วย `key` ต่อสถานะ → View ถูกสร้างใหม่ระหว่างที่นิ้วแตะ ปุ่มจึงค้างในสถานะกดและไม่ทำงาน
- **วิธีที่แก้ไขไปแล้ว:** [รอบ 1 — Failed ❌] `key` ตามสถานะ `pressed` · [รอบ 2] ใช้สีเกือบโปร่งใส (`…01`) แทน `transparent` ไม่สร้าง View ใหม่
- **ผลลัพธ์:** เปิดเมนูได้ 3/3 ครั้ง มุมยังโค้ง · **ห้าม** ใส่ `key` ที่ขึ้นกับ `pressed`

### BUG-048 — [UI · Android] แถบปุ่มระบบยังสว่างเมื่อเลือกธีมมืดหรือโหมดส่วนตัว
- **วันที่ / AI:** 2026-12-24 · Claude Code (Opus 5.6)
- **ไฟล์ที่เกี่ยวข้อง:** `App.tsx`, `package.json` (`expo-navigation-bar`)
- **สถานะ:** `Resolved ✅` (`2026.1224.0046`)
- **อาการ & สาเหตุ:** ธีมในแอปไม่ถูกบอกให้ระบบรู้ แถบปุ่มระบบและกล่องข้อความจึงตามธีมของเครื่อง
- **วิธีที่แก้ไขไปแล้ว:** `Appearance.setColorScheme()` ตามธีมในแอป (หน้าซ้อนและกล่องข้อความ) + `<NavigationBar style="auto" />` (หน้าหลัก)
- **ผลลัพธ์:** ทดสอบบน TCL ผ่าน · เว็บที่มีธีมมืดจะมืดตามแอปด้วย

### BUG-049 — [Google Maps] แถบมืดเปล่าด้านบนแผนที่ และปุ่ม "เส้นทาง" ขึ้นข้อความให้เปิดแอป Maps
- **วันที่ / AI:** 2026-12-24 · Claude Code (Opus 5.6) — ดู DOM และลิงก์จริงบน TCL ผ่าน WebView debugging (เปิดเฉพาะชุดทดสอบ)
- **ไฟล์ที่เกี่ยวข้อง:** `src/utils/mapsHelper.ts`, `tests/core.test.mjs`
- **สถานะ:** `Resolved ✅`
- **อาการ & สาเหตุ:** (1) แถบ `.ml-persistent-promo-banner` ของ Google เหลือพื้นหลังมืดหลังเราซ่อนปุ่ม "เปิดแอป" และแผนที่ถูกดันลง 45px (2) ปุ่มเส้นทางเรียก `maps.app.goo.gl/?link=<หน้าเส้นทาง>` ซึ่งเด้งต่อไปแอป Maps
- **วิธีที่แก้ไขไปแล้ว:** ซ่อนทั้งแถบและคืนพื้นที่ให้แผนที่ · อ่านหน้าเว็บจาก `link` แล้วเปิดในแท็บเดิม ถ้าเป็นการนำทางด้วยเสียง (`dir_action=navigate`) ยังถามก่อนเหมือนเดิม
- **ผลลัพธ์:** ทดสอบบน TCL: ค้นหา Terminal 21 → เส้นทาง → เลือกจุดเริ่ม → แสดงเส้นทางครบ · ปุ่ม "เริ่มต้น" ถามก่อนออกจากแอป
- **พบเพิ่มระหว่างทดสอบ:** ปุ่ม "เริ่มต้น" ในหน้าเส้นทางใช้ลิงก์แบบเดียวกับปุ่มเส้นทาง (ไม่มี `dir_action=navigate`) หน้าจึงโหลดใหม่แทนที่จะถาม · แยกด้วยชื่อแคมเปญของ Google: `ml-nav…` = เริ่มนำทาง (ถามก่อน), `ml-adir…` = เส้นทาง (เปิดในหน้าเดิม) · ทดสอบบน TCL: ถามก่อน, "ใช้หน้าเว็บต่อ" หน้าไม่เปลี่ยน, "เปิดแอป" เริ่มนำทางในแอป Maps ✅ · ถ้า Google เปลี่ยนชื่อแคมเปญ ปุ่มจะกลับไปโหลดหน้าใหม่

### BUG-050 — [นำทาง] คีย์ Google Maps ผิดแล้วหน้าหมุนค้าง · ข้อความไทยคำท้ายหาย · มีสิทธิ์ตำแหน่งพื้นหลังเกินจำเป็น
- **วันที่ / AI:** 2026-12-24 · Claude Code (Opus 5.6) — ทดสอบบน TCL ด้วยคีย์ปลอม (`navigation_test`, กิ่ง `feat/navigation`)
- **ไฟล์ที่เกี่ยวข้อง:** `src/screens/NavigationScreen.tsx`, `src/screens/MainBrowserScreen.tsx`, `app.config.js`
- **สถานะ:** `Needs Retest 🔄`
- **อาการ & สาเหตุ:** (1) เปิดครั้งแรกรอเกิน 10 วินาทีโดยไม่มีข้อความ ตอนแรกคิดว่า SDK ไม่ตอบเพราะคีย์ผิด แต่ทดสอบซ้ำแล้วหน้าข้อกำหนดขึ้น (ครั้งต่อไป 4–5 วินาที) (2) ข้อความจัดกลางถูกวัดความกว้างสั้นไป คำว่า "ได้" หาย (3) SDK เพิ่ม `ACCESS_BACKGROUND_LOCATION` มาเอง (4) โปรแกรมอ่านหน้าจอยังอ่านหน้าเว็บที่อยู่ด้านหลัง
- **วิธีที่แก้ไขไปแล้ว:** รอเกิน 15 วินาทีแสดงข้อความให้ตรวจเน็ตและคีย์ · ข้อความกว้างเต็มแถว · บล็อกสิทธิ์พื้นหลัง (นำทางเริ่มจากหน้าจอ จึงใช้ foreground service ได้) · ซ่อนหน้าด้านหลังจากโปรแกรมอ่านหน้าจอ
- **ผลลัพธ์:** ทดสอบ `2026.1224.0136` บน TCL: สิทธิ์พื้นหลังหายจาก APK, ข้อความเต็มแถว, หน้าด้านหลังถูกซ่อน ✅ · ข้อความรอเกิน 15 วินาทียังไม่ได้เห็นบนเครื่อง เพราะครั้งหลัง ๆ ขึ้นเร็ว · ยังไม่ได้กดรับข้อกำหนดของ Google จึงยังไม่ได้ดูข้อความ "คีย์ไม่ถูกต้อง"
