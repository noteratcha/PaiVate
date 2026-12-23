# ระบบนำทางใน PaiVate (Google Navigation SDK)

สถานะ: โค้ดอยู่ใน branch `feat/navigation` · ยังไม่ได้ทดสอบเส้นทางจริง เพราะต้องมีคีย์ Google Maps ของเจ้าของก่อน

## สิ่งที่เจ้าของต้องทำครั้งเดียว

1. เปิด <https://console.cloud.google.com> สร้างโปรเจกต์ใหม่ เช่น `PaiVate Maps`
2. เปิด **Billing** และผูกบัตร (Google ให้ใช้ฟรี 1,000 ครั้งต่อเดือน เกินนั้น $25 ต่อ 1,000 ครั้ง ตามหน้าราคาที่เช็กเมื่อ 2026-12-24)
3. **Billing → Budgets & alerts** ตั้งแจ้งเตือนเมื่อมีค่าใช้จ่าย
4. **APIs & Services → Library** เปิด `Navigation SDK`, `Maps SDK for Android`, `Maps SDK for iOS`
5. **APIs & Services → Credentials → Create credentials → API key** สร้าง 2 คีย์
   - **Android:** จำกัดที่ Android apps → package `com.noteratcha.paivate` + SHA-1 ของ APK (ดูด้านล่าง)
   - **iPhone:** จำกัดที่ iOS apps → bundle ID `com.noteratcha.paivate` (ถ้าติดตั้งผ่าน SideStore ชื่อ bundle อาจเปลี่ยน ให้ใส่ชื่อที่เปลี่ยนแล้วด้วย)
   - ทั้งสองคีย์จำกัด API ให้เหลือเฉพาะ 3 ตัวในข้อ 4
6. เก็บคีย์ใน GitHub (อย่าส่งคีย์ในแชตและอย่าใส่ในไฟล์โครงการ): รันใน PowerShell แล้ววางคีย์เมื่อถูกถาม

```powershell
gh secret set PAIVATE_MAPS_ANDROID_KEY --repo noteratcha/PaiVate
gh secret set PAIVATE_MAPS_IOS_KEY --repo noteratcha/PaiVate
```

SHA-1 ของ APK ที่ติดตั้งเอง (คีย์ debug ของ Expo): `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
แอปจาก Play Store ใช้ SHA-1 อีกตัว ดูที่ Play Console → App integrity

## ทำงานอย่างไร

- ไม่มีคีย์ = แอปไม่มีระบบนำทางและไม่ขอสิทธิ์ตำแหน่ง (`app.config.js`, `react-native.config.js`)
- มีคีย์ = เมนูมีแถว "นำทาง" (ไม่แสดงในโหมดส่วนตัว) → อธิบายการใช้ตำแหน่ง → ขอสิทธิ์ → ข้อกำหนดของ Google → เลือกปลายทาง → เริ่ม
- ปลายทางมาจาก: หน้า Google Maps ที่เปิดอยู่ · ช่องค้นหา (ใช้ระบบของเครื่อง) · แตะบนแผนที่
- ขอเส้นทางเมื่อกด "เริ่ม" เท่านั้น เพราะ Google คิดเงินตามจำนวนครั้ง
- ปิดหน้านำทาง = หยุดนำทางและหยุดอ่านตำแหน่ง
- `.aab` สำหรับ Play Store ยังไม่ใส่คีย์ ต้องแก้ข้อมูลใน Play Console และนโยบายความเป็นส่วนตัวก่อน

## ขั้นต่อไป

1. ใส่คีย์ → build จาก `feat/navigation` → ทดสอบบน TCL (จำลองการขับ แล้วขับจริงโดยมีคนอื่นดูจอ)
2. ทดสอบผ่านแล้วค่อยรวมเข้า `main` พร้อมแก้ `privacy.html` และ Data safety (ตำแหน่ง)
3. จอรถ Android Auto: ใช้แผนที่ของ Navigation SDK ผ่าน Android for Cars App Library (Google ระบุว่ายังเป็น Preview และต้องผ่านการตรวจ) จอรถแสดงได้เฉพาะแผนที่และเส้นทาง **ห้ามใส่วิดีโอหรือหน้าเว็บในส่วนนี้**
4. CarPlay: ต้องสมัคร Apple Developer และได้สิทธิ์หมวดนำทางจาก Apple
