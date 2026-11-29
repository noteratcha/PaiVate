# PaiVate — คู่มือเปิดใช้งาน Apple CarPlay (Native iOS Config Plugin + Template UI)

โปรเจกต์ PaiVate ตั้งค่า **Native iOS CarPlay Config Plugin** (`plugins/withCarPlay.js`) + **CarPlay Template UI** (`plugins/ios/CarPlaySceneDelegate.swift`) + **Zustand Sync Bridge** (`plugins/ios/PaiVateCarPlayBridge.m` & `src/hooks/useCarPlaySync.ts`) เรียบร้อยแล้ว เพื่อให้ไอคอน **PaiVate** แสดงบน Apple CarPlay และซิงก์ **Speed Dial / Bookmarks** จาก iPhone ได้จริงเมื่อทำ Native Build (EAS Build / Xcode)

---

## สิ่งที่ตั้งค่าไว้แล้วในโค้ด

1. **Configurable CarPlay Entitlement (`app.json` + `plugins/withCarPlay.js`):**
   - กำหนดหมวดสิทธิ์ให้ตรงกับที่ Apple อนุมัติได้ทันทีใน `app.json`:
     ```json
     [
       "./plugins/withCarPlay",
       {
         "entitlement": "com.apple.developer.carplay-audio",
         "enableBackgroundAudio": true
       }
     ]
     ```
   - เปลี่ยนเป็นหมวดอื่นที่ Apple อนุมัติได้ เช่น `com.apple.developer.carplay-driving-task` หรือ `com.apple.developer.carplay-navigation` (หรือ override ผ่านตัวแปรสภาพแวดล้อม `PAIVATE_CARPLAY_ENTITLEMENT`)
   - โหมดบิลด์ฟรี (`PAIVATE_SIDELOAD=1` บน GitHub Actions) จะถอด CarPlay entitlement อัตโนมัติเพื่อให้บัญชี Apple ID ฟรีเซ็นผ่านได้ตามปกติ
2. **Expo SDK 58 Scene Manifest (`Info.plist`):**
   - `UIApplicationSupportsMultipleScenes: true`
   - Phone Scene: `UIWindowSceneSessionRoleApplication` → `$(PRODUCT_MODULE_NAME).SceneDelegate`
   - CarPlay Scene: `CPTemplateApplicationSceneSessionRoleApplication` → `$(PRODUCT_MODULE_NAME).CarPlaySceneDelegate`
   - `UIBackgroundModes: ["audio"]` และ `PaiVateCarPlayEntitlement`
3. **CarPlay Template UI ที่ซิงก์กับ Zustand Store (`plugins/ios/CarPlaySceneDelegate.swift`):**
   - แท็บ **ทางลัด (Speed Dial)** (`CPListTemplate`): ซิงก์รายการจาก `useBookmarksStore.speedDial` + ส่วนคำสั่งด่วน (สลับ Split Screen / Now Playing)
   - แท็บ **บุ๊กมาร์ก (Bookmarks)** (`CPListTemplate`): ซิงก์รายการจาก `useBookmarksStore.bookmarks`
   - แท็บที่ 3 ปรับตามหมวดสิทธิ์อัตโนมัติ:
     - `com.apple.developer.carplay-audio` → `CPNowPlayingTemplate.shared` (ควบคุมเสียง)
     - `com.apple.developer.carplay-driving-task` หรือหมวดอื่น → `CPInformationTemplate` (สถานะ Split Screen / Ad Blocker — ไม่เรียก `CPNowPlayingTemplate` ที่ผิดหมวด)
   - แตะรายการใดบนจอ CarPlay จะส่ง `paivate://open?url=...` หรือ `paivate://action?name=toggle_split` ไปเปิดใน **แท็บปกติ** ของ iPhone ทันที *(ไม่ยุ่งกับแท็บส่วนตัว)*

---

## Checklist ขั้นตอนบน Apple Developer Portal & EAS Build

> **สำคัญ:** CarPlay **ไม่สามารถแสดงผลบน Expo Go หรือบัญชี Apple ID ฟรีได้** ต้องใช้บัญชี **Apple Developer Program (\$99/ปี)** + อนุมัติสิทธิ์ CarPlay + Provisioning Profile ที่เปิด CarPlay

### ขั้นที่ 1: เปลี่ยน Bundle ID จริงใน `app.json`
- เปลี่ยน `expo.ios.bundleIdentifier` จาก `com.yourcompany.paivate` เป็น Bundle ID จริงของบัญชี Apple Developer ของคุณ (เช่น `com.noteratcha.paivate`)

### ขั้นที่ 2: ขอสิทธิ์ CarPlay บน Apple Developer Portal
1. เข้า https://developer.apple.com/contact/carplay/ ด้วยบัญชี Apple Developer Program
2. กรอกคำขอเลือกหมวดที่ตรงกับลักษณะการใช้งานจริง *(เช่น **Audio** → `com.apple.developer.carplay-audio` หรือ **Driving Task** → `com.apple.developer.carplay-driving-task`)* และระบุ Bundle ID ของ PaiVate
3. เมื่อ Apple อนุมัติแล้ว ให้ไปที่ **Certificates, Identifiers & Profiles → Identifiers → เลือก App ID ของ PaiVate**
4. เปิดแท็บ **Additional Capabilities** → ติ๊กเปิดสิทธิ์ **CarPlay** หมวดที่ได้รับอนุมัติ → กด **Save**
5. ถ้าหมวดที่อนุมัติไม่ใช่ `com.apple.developer.carplay-audio` ให้อัปเดตค่า `"entitlement"` ใน `app.json` ให้ตรงกัน
6. **Regenerate Provisioning Profile:** ไปที่ **Profiles** → เลือก Provisioning Profile ของ PaiVate (Ad-Hoc / App Store) → กด **Edit → Save** เพื่อให้ Profile ใหม่รวมสิทธิ์ CarPlay เข้าไปด้วย *(ถ้าใช้ EAS จัดการ credentials อัตโนมัติ ให้รัน `eas credentials -p ios` เพื่อรีเฟรช profile)*

### ขั้นที่ 3: สั่งสร้างบิลด์ทดสอบบน iPhone + CarPlay จริงด้วย EAS Build (รันได้จาก Windows)
```powershell
# 1. ซิงก์โค้ดล่าสุด + ตรวจ TypeScript & Unit Tests
.\scripts\sync-build.ps1 -Check
npm test

# 2. (เฉพาะกรณีใช้ --profile development) ลง expo-dev-client ผ่านสคริปต์ปลอดภัยก่อน
.\scripts\install-pkg.ps1 expo-dev-client

# 3. ย้ายไปโฟลเดอร์ build บนไดรฟ์เครื่อง (ห้ามรัน EAS/npm ตรงใน Google Drive)
cd "$env:LOCALAPPDATA\PaiVate\build"
eas login
eas build:configure

# เลือกโปรไฟล์ที่ต้องการ:
# A) Development Build สำหรับ iPhone จริง + รถ CarPlay (เชื่อมต่อ Metro debug ได้)
eas build --platform ios --profile development

# B) Ad-hoc Preview Build สำหรับลงทดสอบบน iPhone จริง + CarPlay (ไม่ต้องเปิด Metro)
eas build --platform ios --profile preview

# C) TestFlight Build สำหรับส่งลิงก์ให้เครื่องอื่นติดตั้งง่าย ๆ ใน 1 แตะ (สูงสุด 10,000 คน)
eas build --platform ios --profile testflight
```

### ขั้นที่ 4: ทดสอบบน Xcode CarPlay Simulator (กรณีมีเครื่อง Mac)
1. รัน `npx expo prebuild --platform ios --clean` แล้วเปิด `ios/PaiVate.xcworkspace` ใน Xcode
2. รันแอปบน iOS Simulator → กดเมนู **I/O → External Displays → CarPlay** จะเห็นไอคอน **PaiVate** และแท็บ Speed Dial / Bookmarks ทันที
