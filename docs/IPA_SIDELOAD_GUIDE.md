# PaiVate — คู่มือสร้างไฟล์ `.ipa` ฟรีด้วย GitHub Actions และลง iPhone (0 บาท)

คู่มือนี้ใช้สร้างไฟล์ **`PaiVate-v1.0.0-unsigned.ipa`** ฟรีบนเครื่อง macOS ของ **GitHub Actions** (ไม่ต้องมีเครื่อง Mac และไม่ต้องจ่าย Apple Developer \$99/ปี) แล้วนำไปติดตั้งลง iPhone ด้วย **SideStore** หรือ **AltStore**

---

## ข้อจำกัดของบัญชี Apple ID ฟรี (ควรรู้ก่อนเริ่ม)
- แอปจะหมดอายุทุก **7 วัน** ต้องกด Refresh *(**SideStore** รีเฟรชเองบน iPhone ผ่าน Wi-Fi ได้เลยโดยไม่ต้องต่อคอมหลังลงครั้งแรก)*
- ติดตั้งแอป Sideload ได้สูงสุด **3 แอปพร้อมกัน** (รวมตัว SideStore/AltStore เอง 1 แอป → เหลือลงเพิ่มได้ 2 แอป)
- โหมดสร้าง `.ipa` นี้จะตั้งค่า `PAIVATE_SIDELOAD=1` อัตโนมัติเพื่อ **ถอดสิทธิ์ CarPlay (`com.apple.developer.carplay-audio`) ออกชั่วคราว** (เพราะ Apple ID ฟรีเซ็นสิทธิ์นี้ไม่ได้) แต่ **Background Audio, AirPlay, Split Screen, Face ID, Ad Blocker และฟีเจอร์ทั้งหมดบน iPhone ทำงานครบ 100%**
- **โควต้าฟรี GitHub Actions:**
  - **Public Repository:** ใช้ macOS runner ฟรีไม่จำกัด
  - **Private Repository:** ได้โควต้าฟรี ~200 นาที macOS/เดือน (1 บิลด์ใช้ประมาณ 10–15 นาที) — เวิร์กโฟลว์นี้ตั้งเป็น **กดรันเอง (`workflow_dispatch`)** เพื่อไม่ให้เสียโควต้าทุกครั้งที่ commit โค้ด

---

## ขั้นตอนที่ 1: นำโปรเจกต์ PaiVate ขึ้น GitHub (ทำครั้งเดียว)

1. สมัคร/ล็อกอินที่ https://github.com แล้วกด **New repository** ตั้งชื่อเช่น `PaiVate` *(แนะนำเป็น Private หรือ Public ก็ได้ — โค้ดเราไม่มี API key ลับ)*
2. เปิด PowerShell ที่โฟลเดอร์ `e:\My Drive\ส่วน ทข.ปข.10\เว็บ\PaiVate` แล้วเชื่อม remote + push:
   ```powershell
   git remote add origin https://github.com/<USERNAME>/PaiVate.git
   git push -u origin main
   ```

---

## ขั้นตอนที่ 2: กดสร้างไฟล์ `.ipa` ฟรีบน GitHub Actions

1. เปิดหน้า GitHub Repository ของคุณ → กดแท็บ **Actions**
2. เลือกเวิร์กโฟลว์ด้านซ้ายชื่อ **`Build iOS Unsigned IPA (Free Sideload)`**
3. กดปุ่ม **`Run workflow`** → กดยืนยัน **`Run workflow`** (ไม่ต้องกรอกช่องเสริม หรือจะใส่ `ios_bundle_id` ที่ต้องการก็ได้)
4. รอบิลด์ประมาณ **10–15 นาที** (ขึ้นเครื่องหมายถูกสีเขียว ✅)
5. กดเข้าไปในงานที่รันเสร็จแล้ว เลื่อนลงมาที่หัวข้อ **Artifacts** → กดดาวน์โหลด **`PaiVate-iOS-v1.0.0-unsigned-ipa`** แล้วแตกไฟล์ `.zip` จะได้ไฟล์ **`PaiVate-v1.0.0-unsigned.ipa`**

---

## ขั้นตอนที่ 3: ติดตั้ง `.ipa` ลง iPhone ฟรี (เลือกอย่างใดอย่างหนึ่ง)

### วิธี A: SideStore *(แนะนำ — รีเฟรชทุก 7 วันบน iPhone เองได้เลยไม่ต้องต่อคอม)*
1. ติดตั้ง **SideStore** ลง iPhone ครั้งแรกตามคู่มือทางการที่ https://sidestore.io *(ใช้คอม Windows แค่ครั้งเดียว)*
2. ส่งไฟล์ **`PaiVate-v1.0.0-unsigned.ipa`** เข้า iPhone (ผ่าน AirDrop / Google Drive / LINE / iCloud Drive)
3. เปิดแอป **SideStore** บน iPhone (เปิด Local VPN ตามที่ SideStore แนะนำ) → แท็บ **My Apps** → กดปุ่ม **`+`** มุมซ้ายบน → เลือกไฟล์ **`PaiVate-v1.0.0-unsigned.ipa`**
4. รอเซ็นและติดตั้ง ~1 นาที → ไอคอน **PaiVate** จะขึ้นบนหน้าจอ Home ของ iPhone พร้อมใช้งานทันทีแม้ปิดคอมแล้ว!

### วิธี B: AltStore *(ใช้คอม Windows รีเฟรชผ่าน Wi-Fi)*
1. ติดตั้ง **AltServer** บน Windows จาก https://altstore.io *(ต้องลง iTunes และ iCloud เวอร์ชันเว็บ Apple ไม่ใช่ Microsoft Store)*
2. เสียบสาย iPhone → กด **Install AltStore** → เปิด **การตั้งค่า → ทั่วไป → VPN และการจัดการอุปกรณ์** บน iPhone เพื่อกด **เชื่อถือ (Trust)**
3. เปิด **AltStore** บน iPhone → แท็บ **My Apps** → กด **`+`** → เลือกไฟล์ **`PaiVate-v1.0.0-unsigned.ipa`**

---

## หมายเหตุสำคัญเมื่ออยากอัปเดตเวอร์ชันใหม่
- หลังแก้โค้ดและ `git push` ขึ้น GitHub แล้ว แค่กด **Actions → Run workflow** ใหม่ → โหลด `.ipa` ตัวใหม่มาทับใน SideStore/AltStore ข้อมูลบุ๊กมาร์ก/ตั้งค่าเดิมในเครื่องจะยังอยู่ครบ (ตราบใดที่ใช้ `bundleIdentifier` เดิม)
