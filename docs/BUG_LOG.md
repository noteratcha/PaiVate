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
