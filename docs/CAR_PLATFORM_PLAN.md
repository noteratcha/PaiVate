# PaiVate — แผนรองรับจอรถ (ทางเลือก A)

> สถานะ: **อนุมัติแล้ว (2026-12-02)** — เริ่มเฟส 1–2 หลังแอป Android มือถือนิ่ง · เขียนโดย Claude Code (Opus 5.5)
> อ้างอิง: CarPlay Developer Guide (Apple, 2026-10-13), Android for Cars docs + Car app quality guidelines (Google)

## เป้าหมาย

1. **แอปมือถือคงเป็นเบราว์เซอร์เหมือนเดิม** (WebView, YouTube, แบ่งจอ) — ใช้ได้บน iPhone, Android และกล่อง AION V AI Box
2. **เพิ่มหน้าจอรถแยก** ที่ใช้ Template ของ Apple / Google ล้วน ไม่แสดงหน้าเว็บ เพื่อให้ผ่านรีวิวหมวดแอปรถ
3. **แยก Logic ออกจาก UI**: ข้อมูลกลาง (กำลังเล่นอะไร, รายการล่าสุด, คำสั่ง เล่น/หยุด) อยู่ชั้นเดียว แล้วให้ UI มือถือ, CarPlay, Android Auto อ่านจากชั้นนั้น

## สิ่งที่เอกสารทางการบังคับ (สรุป)

| เรื่อง | Apple CarPlay | Google Android Auto / Automotive |
| :--- | :--- | :--- |
| UI บนจอรถ | Template ล้วน, iOS วาดเอง (Guide หน้า 15) | Template (Car App Library) หรือ Media browse tree ที่ระบบรถวาดเอง |
| หมวดที่ใกล้ PaiVate | **Audio** (`carplay-audio`) — ต้องเป็นแอปเล่นเสียงเป็นหลัก | **Media** (`MediaBrowserService` / `MediaSession`) หรือ **POI** (Car App Library) |
| เบราว์เซอร์ / หน้าเว็บบนจอรถ | ไม่มีหมวดเบราว์เซอร์ | ไม่รองรับบน Android Auto · Automotive ได้เฉพาะตอนจอด (ยังเป็น labs) |
| กฎสำคัญ | ทุกขั้นตอนต้องทำได้โดยไม่แตะ iPhone · หมวดเดียวต่อแอป | ห้ามใช้ระหว่างขับสำหรับหมวด parked · รีวิวไม่ผ่าน = อัปเดตทั้งแอปถูกระงับ |
| บัญชี | ต้องได้ entitlement จาก Apple (ผูกกับ Apple Developer account) | Google Play Console + opt-in Android Auto/Automotive |
| ไม่เกี่ยว | — | กล่อง AION V AI Box (Android ธรรมดา ไม่ใช่ Android Auto) |

## 0. การตัดสินใจของเจ้าของ (2026-12-02)

- ✅ **ทางเลือก A** — คงเบราว์เซอร์ในแอปมือถือ + เพิ่มหน้าจอรถแยก (Template ล้วน)
- ✅ **Apple Developer Program** — จะสมัครในอนาคต → เฟส 3 รอจนกว่าจะสมัคร (เฟส 1–2 ทำได้ก่อน)
- ✅ **Google Play Console** — สมัครตอนจะปล่อยแอป → เฟส 4 พัฒนา/ทดสอบด้วย DHU ไปก่อนได้
- ✅ **ฝั่ง Android ใช้หมวด Media** (ไม่ทำ POI)
- ✅ ลำดับตามที่แนะนำด้านล่าง

### ตัวเลือกที่พิจารณา (บันทึกไว้)

1. **Apple Developer Program ($99/ปี)** — ไม่มี = ทำ CarPlay จริงไม่ได้ (ขอ entitlement / ทดสอบในรถ / ขึ้น App Store) → ถ้าไม่สมัคร ข้ามเฟส 3
2. **Google Play Console ($25 ครั้งเดียว)** — ต้องมีเพื่อปล่อยหมวด Android Auto (ทดสอบบนคอมด้วย DHU ได้ก่อนโดยไม่ต้องจ่าย)
3. **หมวดฝั่ง Android**:
   - **Media (แนะนำ)** — ตรงกับ CarPlay Audio, ใช้ Logic ชุดเดียวกัน, หมวดนี้เปิดทั่วไปแล้ว (GA)
   - **POI ที่ชาร์จ EV** — เหมาะกับ AION V แต่ต้องมีแหล่งข้อมูลที่ชาร์จ (API ภายนอก = มีค่าใช้จ่าย/ต้องเปิดเผยความเป็นส่วนตัว) และต้อง "มีประโยชน์มากกว่ารายการสถานที่"

## ความเสี่ยงที่ต้องรู้ก่อน

- **Apple อาจไม่อนุมัติหมวด Audio** เพราะ PaiVate เป็นเบราว์เซอร์ (กฎ: "designed primarily to provide audio playback") — ตัดสินโดยคนรีวิว
- **เงื่อนไขของ YouTube**: การเล่นเสียง YouTube เบื้องหลังจากแอปอื่นอาจขัดเงื่อนไขการใช้บริการของ YouTube — **ยังไม่ได้ตรวจ** ต้องตรวจก่อนเฟส 3–4
- **เสียงจาก WebView ตอนจอดับ / แอปอยู่เบื้องหลัง** บน iOS ไม่เสถียร (ระบบอาจหยุดเสียง) — ต้องทดสอบจริงในเฟส 2
- **ไม่มีเครื่อง Mac**: CarPlay Simulator ต้องใช้ Xcode บน Mac → ทดสอบ CarPlay ได้แค่ในรถจริงด้วย build ที่ลงชื่อแบบเสียเงิน (สร้างบน GitHub Actions `macos-26`)

## แผนงานเป็นเฟส

### เฟส 1 — ทำหน้าจอ CarPlay ปัจจุบันให้ไม่ผิดกฎ (เล็ก · ไม่ต้องเสียเงิน)
ตอนนี้ `plugins/ios/CarPlaySceneDelegate.swift` มี Speed Dial / บุ๊กมาร์ก ที่กดแล้วไปเปิดเว็บบน iPhone → ขัดกฎ "ทำได้โดยไม่แตะ iPhone"
- ตัดแท็บ Speed Dial / บุ๊กมาร์ก / Quick Actions ออกจาก CarPlay
- เหลือ `CPTabBarTemplate` → "กำลังเล่น" (`CPNowPlayingTemplate`) + "เล่นล่าสุด" (`CPListTemplate`)
- ปิดการเปิด CarPlay ใน build ที่ไม่มี entitlement (sideload ทำอยู่แล้วด้วย `PAIVATE_SIDELOAD=1`)
- ผลลัพธ์: โค้ด CarPlay พร้อมยื่นขอ entitlement หมวด Audio

### เฟส 2 — ชั้น Logic กลาง "สื่อที่กำลังเล่น" (กลาง · ไม่ต้องเสียเงิน) — ✅ โค้ดเสร็จ 2026-12-22 (รอทดสอบบนเครื่อง)
> ทำจริง: `src/core/media/nowPlaying.ts`, `src/core/media/mediaCommandBus.ts`, `src/store/useNowPlayingStore.ts`, การ์ด "กำลังเล่น" บนหน้าแรก · รายการล่าสุดเก็บในหน่วยความจำเท่านั้น · **ไม่ทำงานบนหน้า YouTube** (ตามกฎเดิมของเจ้าของ) — ถ้าต้องการให้ YouTube ส่งสถานะขึ้นจอรถ ต้องตรวจเงื่อนไข YouTube ก่อนแล้วค่อยปลดเงื่อนไขนี้
แยก Logic ออกจาก UI — ทุกหน้าจอ (มือถือ / CarPlay / Android) อ่านจากที่เดียว
- `src/core/media/` (TypeScript ล้วน ไม่มี React) — สถานะ: ชื่อ, ช่อง/ศิลปิน, รูปปก, ความยาว, ตำแหน่ง, กำลังเล่นไหม, รายการล่าสุด (ไม่บันทึกจากแท็บส่วนตัว)
- ฝั่ง WebView: ต่อยอด `src/utils/mediaHelper.ts` ให้อ่าน `navigator.mediaSession.metadata` + สถานะ `<video>` แล้ว `postMessage` ขึ้นมา
- คำสั่ง เล่น / หยุด / ถัดไป / ย้อน → `injectJavaScript` ไปที่ WebView ที่กำลังเล่น
- `src/store/useNowPlayingStore.ts` (zustand, memory-only) + unit tests
- ผลลัพธ์: มือถือรู้ว่ากำลังเล่นอะไร — ใช้ได้ทันทีกับการ์ด "กำลังเล่น" ในแอป และเป็นฐานของเฟส 3–4

### เฟส 3 — iOS: Now Playing + CarPlay Audio (กลาง · ต้องมี Apple Developer Program)
- native module ส่งสถานะจากเฟส 2 เข้า `MPNowPlayingInfoCenter` และรับคำสั่งจาก `MPRemoteCommandCenter` (ตอนนี้ยังไม่มี → `CPNowPlayingTemplate` จะว่าง)
- ได้ปุ่มควบคุมบนหน้าจอล็อก / Control Center ด้วย (ใช้ได้แม้ไม่มี CarPlay)
- ยื่นขอ entitlement `com.apple.developer.carplay-audio` ที่ developer.apple.com/carplay
- สร้าง provisioning profile ที่มี CarPlay → build `.ipa` แบบลงชื่อบน GitHub Actions → ทดสอบในรถจริง

### เฟส 4 — Android Auto: Media (กลาง–ใหญ่ · ทดสอบฟรีด้วย DHU)
> ทำจริง (2026-12-23): `modules/paivate-media-session` (Media3 `MediaLibraryService` + `SimpleBasePlayer` ที่สั่งงานหน้าเว็บ), `plugins/withAndroidAuto.js`, `src/core/media/mediaSession.ts`, `src/services/mediaSessionBridge.ts`, `src/hooks/useMediaSessionSync.ts`
> - จอรถมี 1 รายการ "เล่นล่าสุด" + หน้ากำลังเล่นของระบบรถ · ได้ปุ่มบนจอล็อก / แถบแจ้งเตือน / หูฟังบลูทูธด้วย
> - แท็บส่วนตัวไม่ถูกส่งออก · รายการไม่มี URL · service รับเฉพาะ Android Auto / ระบบ / Assistant แอปอื่นอ่านไม่ได้
> - คำสั่งไป WebView ผ่าน native ตรง เพราะ React Native พัก `injectJavaScript` ไว้ตอนแอปอยู่เบื้องหลัง
> - **ปิดใน build ขึ้น Play Store** (`EXPO_PUBLIC_PAIVATE_STORE_BUILD=1`) จนกว่าจะเริ่มเฟส 5 — เปิดด้วย `PAIVATE_ANDROID_AUTO=1` · ตอนเปิดต้องกรอกแบบฟอร์ม foreground service (mediaPlayback) ใน Play Console
> - ข้อจำกัด: ต้องเปิดแอปบนมือถือก่อน (รายการล่าสุดอยู่ในหน่วยความจำเท่านั้น) · YouTube ไม่ขึ้นจอรถ (ไม่ฉีดสคริปต์ตามกฎเดิม) · APK นอก Play ต้องเปิด "แหล่งที่ไม่รู้จัก" ในโหมดนักพัฒนาของ Android Auto
- Expo native module ใหม่ (แบบเดียวกับ `modules/paivate-split-launcher`): `MediaLibraryService` + `MediaSession` (Media3)
- browse tree: "กำลังเล่น", "เล่นล่าสุด" — ระบบรถวาดเป็นรายการ/ตารางเอง
- คำสั่งจาก Android Auto → JS → WebView (ชั้นเดียวกับเฟส 2)
- `automotive_app_desc.xml` + metadata ใน manifest ผ่าน config plugin
- ทดสอบด้วย **Desktop Head Unit (DHU)** บน Windows + มือถือ TCL ก่อน แล้วค่อยรถจริง
- *(ถ้าเลือก POI แทน: Car App Library `PlaceListMapTemplate` + แหล่งข้อมูลที่ชาร์จ + ส่งต่อแอปนำทาง — ขนาดงานใกล้เคียงกัน แต่ไม่ใช้ชั้นสื่อจากเฟส 2)*

### เฟส 5 — ยื่นรีวิว
- **Google**: Play Console → opt-in Android Auto → ผ่าน car app quality review (ระวัง: ไม่ผ่าน = อัปเดตทั้งแอปถูกระงับ → แยก track ทดสอบก่อน)
- **Apple**: App Store Connect ตามปกติ + แนบคำอธิบายการใช้ CarPlay Audio
- อัปเดต `/privacy` ถ้าเพิ่มการเก็บ "เล่นล่าสุด"

## ลำดับที่แนะนำ

1. รอ Android แอปมือถือนิ่งก่อน (ตามที่ตกลงไว้)
2. **เฟส 1 + 2** (ไม่ต้องเสียเงิน ได้ประโยชน์บนมือถือทันที)
3. **เฟส 4** (ทดสอบฟรีด้วย DHU) — ตัดสินใจเรื่อง Play Console ตอนจะปล่อย
4. **เฟส 3** เมื่อสมัคร Apple Developer Program แล้ว
5. **เฟส 5**

## สิ่งที่แผนนี้ไม่ทำ

- ไม่เอา WebView ออกจากแอปมือถือ (ทางเลือก B) — ถ้าผู้สั่งยืนยันว่าต้องเอาออกทั้งหมด ต้องกลับมาตัดสินใจใหม่ เพราะ YouTube / แบ่งจอ จะหายทั้งหมด
- ไม่แสดงหน้าเว็บหรือวิดีโอบนจอรถ (ทั้งสองค่ายไม่อนุญาตระหว่างขับ)
- ไม่ทำเบราว์เซอร์ตอนจอดบน Android Automotive (ยังเป็น labs ปล่อยจริงไม่ได้)

---

## แผนเก็บไว้: ลอง CBrowser บนรถที่มี CarPlay (บันทึก 2026-12-23 — ยังไม่เริ่ม)

**เป้าหมาย:** ดูว่า CBrowser บน iPhone ทำอะไรได้บ้างบนจอ CarPlay แล้วเลือกฟีเจอร์ที่ควรทำใน PaiVate

**ต้องมี:** iPhone + รถที่มี CarPlay (จำลองบน Windows ไม่ได้ — CarPlay Simulator มีเฉพาะ Mac)

**ขั้นตอน (ทำตอนจอดรถเท่านั้น)**
1. ลง "CBrowser: Web Browser" ของ **Happy advert Limited** (App Store id `6835016583`) — มีแอปชื่อซ้ำหลายตัว ให้ดูชื่อผู้พัฒนา · อย่าเพิ่งจ่ายเงิน
2. จดรุ่นรถและเวอร์ชัน iOS แล้วเสียบสายให้ CarPlay ขึ้น
3. ถ่ายรูปหน้าแรก, หน้า YouTube ตอนเล่น, หน้าตั้งค่า และข้อความที่แอปเด้งขึ้นมา
4. จดว่าไอคอนขึ้นใน CarPlay ไหม มีภาพ/เสียงไหม กดบนจอรถได้ไหม
5. ส่งรูปให้ AI สรุปเทียบกับ PaiVate

**สิ่งที่รู้แล้ว**
- Apple ไม่มีหมวดเบราว์เซอร์ใน CarPlay · หมวดวิดีโอต้องเป็นแอปที่ทำมาเพื่อเล่นวิดีโอเป็นหลัก ใช้ AirPlay video และขอ entitlement (คู่มือ ต.ค. 2026) → PaiVate แบบเบราว์เซอร์ไม่น่าเข้าเกณฑ์
- CBrowser `com.happyadvert.cbrowser` 1.0.0 (8) — อ่านจากข้อมูลที่แอปแจ้ง iOS (2026-12-23 ไม่ได้แกะโค้ด): มี entitlement `com.apple.developer.carplay-maps` + `carplay-video`, ประกาศ `CPTemplateApplicationScene`, `UIBackgroundModes: audio`, `NSAllowsArbitraryLoads`, มีคำขอติดตามโฆษณา (`NSUserTrackingUsageDescription`)
  - **ข้อสันนิษฐาน:** สิทธิ์ `carplay-maps` ให้แอปนำทางวาดหน้าจอเองบนจอรถได้ จึงน่าจะเอาหน้าเว็บไปวางแทนแผนที่ · ผิดจุดประสงค์ของหมวดนำทาง เสี่ยงโดนถอนสิทธิ์ → **PaiVate จะไม่ทำตาม**
- แอปแนวเดียวกัน (APTV) มีข่าวว่าใช้ไม่ได้หลัง iOS 27.2
- PaiVate บน iPhone (SideStore) ขึ้น CarPlay ไม่ได้ เพราะไม่มี entitlement
- ขอบเขต: ศึกษาจากการใช้งาน ไม่ถอดรหัสแอป ไม่ใช้โค้ด/โลโก้ของเขา และไม่ทำให้วิดีโอเล่นตอนรถวิ่ง

**ผลทดสอบ Android Auto (DHU + TCL, 2026-12-23)**
- CBrowser สีเขียวบน Play Store (`com.aeapp.astryxbrowser`, AeApps) เป็นคนละผู้พัฒนา: ไม่มีไอคอนบนจอรถ เสียงหยุดเมื่อออกจากแอป
- PaiVate `2026.1223.0745`: มีไอคอน ชื่อเพลง ศิลปิน รูปปก เล่นต่อเบื้องหลัง และคำสั่งหยุด/ถัดไปใช้ได้

**ไอเดียฟีเจอร์จาก CBrowser สีเขียว (ยังไม่ได้ตัดสินใจทำ):** Cast ขึ้นทีวี · Picture-in-Picture บน Android · เลือกปิดหลายแท็บ · ภาพตัวอย่างแท็บ (ยกเว้นแท็บส่วนตัว)
