# PaiVate — คู่มือเปิดใช้งาน iOS CarPlay (CarPlay Audio)

โปรเจกต์ PaiVate ตั้งค่า **Native iOS CarPlay Audio Config Plugin** (`plugins/withCarPlay.js` + `plugins/ios/CarPlaySceneDelegate.swift`) เรียบร้อยแล้ว เพื่อให้ขึ้นไอคอนและหน้าจอควบคุมสื่อบน Apple CarPlay ได้เมื่อทำ Native Build (EAS Build / Xcode)

---

## สิ่งที่ตั้งค่าไว้แล้วในโค้ด
1. **Entitlement:** `com.apple.developer.carplay-audio = true`
2. **Info.plist:**
   - `UIBackgroundModes`: `["audio"]`
   - `UIApplicationSceneManifest`: ผูก `CPTemplateApplicationSceneSessionRoleApplication` เข้ากับ `$(PRODUCT_MODULE_NAME).CarPlaySceneDelegate`
3. **Native Swift Scene Delegate (`plugins/ios/CarPlaySceneDelegate.swift`):**
   - สร้างหน้าจอ CarPlay ด้วย `CPTabBarTemplate` (แท็บ **PaiVate** + แท็บ **กำลังเล่น / Now Playing**)
   - ตั้งค่า `AVAudioSession` โหมด `.playback` + `.allowAirPlay`
4. **WebView Media (`src/components/BrowserView.tsx` & `src/utils/mediaHelper.ts`):**
   - เปิด `allowsAirPlayForMediaPlayback`, `allowsPictureInPictureMediaPlayback` และป้องกันเว็บหยุดเสียงเองเมื่อพับหน้าจอ

---

## ขั้นตอนออกบิลด์ iOS เพื่อใช้บน CarPlay จริง

> **สำคัญ:** CarPlay **ไม่ทำงานบน Expo Go** ต้องสร้างเป็น **EAS Development Build** หรือ **EAS Preview Build** (หรือ build ผ่าน Xcode)

### 1. เปลี่ยน `bundleIdentifier` ใน `app.json`
เปลี่ยนจากค่าตัวอย่าง `com.yourcompany.paivate` เป็น Bundle ID จริงของบัญชี Apple Developer ของคุณ (เช่น `com.yourname.paivate`)

### 2. ขอสิทธิ์ CarPlay Audio Entitlement จาก Apple
1. เข้าไปที่ [Apple CarPlay Entitlement Request](https://developer.apple.com/contact/carplay/) ด้วยบัญชี **Apple Developer Program** (แบบเสียรายปี)
2. เลือกหมวด **Audio** (`com.apple.developer.carplay-audio`) และระบุ Bundle ID ของ PaiVate
3. เมื่อ Apple อนุมัติแล้ว ให้ไปเปิด **Additional Capabilities → CarPlay Audio App** ในหน้า Certificates, Identifiers & Profiles ของ Bundle ID นั้น

### 3. สร้างบิลด์ iOS ด้วย EAS Build (ทำได้จาก Windows)
```powershell
# ซิงก์ไฟล์ล่าสุดเข้าแคชบนเครื่องก่อน
.\scripts\sync-build.ps1 -Check

# เข้าไปที่แคชบนเครื่องแล้วสั่ง EAS Build
cd "$env:LOCALAPPDATA\PaiVate\build"
npm install -g eas-cli
eas login
eas build:configure

# สำหรับติดตั้งทดสอบบน iPhone / CarPlay จริง
eas build --platform ios --profile preview
```

### 4. ทดสอบบน Xcode CarPlay Simulator (กรณีมีเครื่อง Mac)
1. รัน `npx expo prebuild --platform ios --clean` แล้วเปิด `ios/*.xcworkspace` ใน Xcode
2. รันแอปบน iOS Simulator
3. กดเมนู **I/O → External Displays → CarPlay** จะเห็นไอคอน **PaiVate** ขึ้นบนหน้าจอ CarPlay จำลองทันที
