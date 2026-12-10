# คู่มือต้นแบบการขายแอปบน Google Play Store + RevenueCat (สำหรับนักพัฒนาไทย)

> **วัตถุประสงค์:** บันทึกขั้นตอนจริง การตั้งค่าทั้งหมด และข้อควรระวัง (Gotchas) ที่เรียนรู้จากการนำ **PaiVate** ขึ้นขายบน Google Play Store ตั้งแต่ 0 จนส่ง Closed Testing สำเร็จ — สามารถหยิบเอกสารนี้ไปใช้เป็น **Blueprint** สำหรับขายแอปตัวต่อไปได้ทันทีโดยไม่เสียเวลาลองผิดลองถูกซ้ำ

---

## ภาพรวมลำดับการทำงาน (End-to-End Checklist)

```text
[1] บัญชี Play Console + รับเงิน 15% + บัญชีธนาคารไทย + ภาษี W-8BEN
       ↓
[2] เตรียมตัวแอปขายจริง (ตัด Sandbox + Upload Keystore + Build .aab)
       ↓
[3] สร้างแอปใน Play Console → อัปโหลด .aab แรกเข้า Internal Testing (ปลดล็อกเมนูสินค้า)
       ↓
[4] สร้างสินค้า (Subscription / One-time) + เปิด License Testing
       ↓
[5] เชื่อม Google Cloud Service Account ↔ Play Console ↔ RevenueCat
       ↓
[6] ตั้งค่าแอปให้ครบ 9 ข้อ + Trader Status + Advertising ID + ภาพหน้าร้าน
       ↓
[7] ทดสอบซื้อจริงผ่าน Internal Testing (ฟรี ไม่เสียเงิน)
       ↓
[8] เปิด Closed Testing + ผูก Google Group → รีวิว 1–3 วัน → หาผู้ทดสอบ 12+ คน ครบ 14 วัน → เปิดขายจริง (Production)
```

---

## ขั้นที่ 1: บัญชีนักพัฒนา, ค่าธรรมเนียม 15%, บัญชีรับเงิน & ภาษีสหรัฐฯ (ทำครั้งเดียวใช้ได้ทุกแอป)

### 1.1 สมัครบัญชี Google Play Console (Personal)
- ค่าสมัครครั้งเดียว **`$25` USD**
- **ยืนยันตัวตน (Identity Verification):**
  - ชื่อ-นามสกุล + ที่อยู่ในเอกสาร (บัตรประชาชน/หนังสือเดินทาง/บิล) **ต้องตรงกับ `payments.google.com` ทุกตัวอักษร**
  - ยืนยันเบอร์โทรศัพท์ + อีเมลนักพัฒนาให้ครบ

### 1.2 สมัครลดค่าธรรมเนียมเหลือ 15% (แทน 30%)
- ไปที่ **Google Play Console → จัดการบัญชี / กลุ่มบัญชี → สิทธิ์ค่าบริการ 15%**
- กดสมัครรับสิทธิ์ **15% service fee tier** (สำหรับรายได้ `$1M` USD แรกต่อปี — ประหยัดได้ครึ่งหนึ่งทันที!)

### 1.3 ผูกบัญชีธนาคารไทยรับเงินโอน
- ไปที่ **`โปรไฟล์การชำระเงิน (Payments profile)` → `ช่องทางรับการชำระเงิน` → `เพิ่มบัญชีธนาคาร`**
- กรอกชื่อบัญชีภาษาอังกฤษ (ตรงกับหน้าสมุดบัญชี), เลขบัญชี, และ **SWIFT / BIC Code** ของธนาคารไทย
- ขั้นต่ำโอนเงินอัตโนมัติ (Payment threshold): `$1` USD ขึ้นไป

### 1.4 กรอกแบบฟอร์มภาษีสหรัฐฯ `W-8BEN` (สำคัญมาก! ลดภาษีหัก ณ ที่จ่ายจาก 30% เหลือ 0% / 5%)
- ไปที่ **`โปรไฟล์การชำระเงิน` → `จัดการการตั้งค่า` → `ข้อมูลภาษีของสหรัฐอเมริกา` → `จัดการข้อมูลภาษี` → `เพิ่มข้อมูลภาษี`**
- ค่าที่ต้องเลือกสำหรับบุคคลธรรมดาในประเทศไทย:
  1. **ประเภทบัญชี:** `บุคคลธรรมดา (Individual)`
  2. **เป็นพลเมืองหรือผู้มีถิ่นที่อยู่ในสหรัฐฯ หรือไม่:** `ไม่`
  3. **แบบฟอร์มภาษี:** `W-8BEN`
  4. **Foreign TIN (เลขประจำตัวผู้เสียภาษีต่างประเทศ):** กรอก **เลขบัตรประชาชนไทย 13 หลัก** *(ไม่ต้องใส่ขีด)*
  5. **ที่อยู่:** ภาษาอังกฤษตรงกับที่ยืนยันตัวตนไว้
  6. **สนธิสัญญาภาษี (Tax treaty):** เลือก **`ใช่`** → ประเทศ **`ไทย`** → ติ๊กทั้ง 2 ข้อนี้:
     - ✅ **ค่าสิทธิของลิขสิทธิ์อื่นๆ (Other copyright royalties):** `บทบัญญัติข้อ 12 วรรค 2A` → อัตรา **`5%`** + ติ๊กช่องยืนยัน
     - ✅ **รายได้จากบริการหรือธุรกิจอื่นๆ (Services):** `บทบัญญัติข้อ 7 วรรค 1` → อัตรา **`0%`** + ติ๊กช่องยืนยัน
  7. **กิจกรรมและบริการที่ดำเนินการในสหรัฐฯ:** `ไม่` + ติ๊กยืนยัน
  8. **การรายงานภาษี:** `รับเอกสารแบบไม่ใช้กระดาษ (Paperless)`
  9. **ลงชื่อ:** ชื่อ-นามสกุลภาษาอังกฤษเต็ม → กด **`ส่ง`** *(ระบบอนุมัติทันที)*
- *หมายเหตุ:* `ข้อมูลภาษีของไทย` และ `ไต้หวัน` ไม่ต้องกรอกหากไม่ได้จดทะเบียน VAT
- *Gotcha:* กระดิ่งแจ้งเตือนสีแดง "เกิดปัญหาเร่งด่วนกับบัญชีการชำระเงิน" ใน Play Console อาจค้างอยู่ 1–24 ชม. หลังผูกบัญชีเสร็จ ให้เช็กใน `โปรไฟล์การชำระเงิน` หรือ `payments.google.com` ถ้าไม่มีแถบแดงแล้วคือเรียบร้อย

---

## ขั้นที่ 2: เตรียมตัวแอปเวอร์ชันขายจริง (`.aab`) & Upload Keystore

### 2.1 Upload Keystore ถาวร (ห้ามทำหาย!)
- สร้าง `.jks` ด้วย `keytool` (หรือสคริปต์ `scripts/create-upload-keystore.ps1`)
- **สำรองไฟล์ `.jks` และรหัสผ่านไว้ที่ปลอดภัยอย่างน้อย 2 แห่ง** (ห้าม commit เข้า Git repo)
- แปลงเป็น Base64 ใส่ใน **GitHub Actions Secrets (5 ค่า):**
  1. `*_UPLOAD_KEYSTORE_BASE64`
  2. `*_UPLOAD_STORE_PASSWORD`
  3. `*_UPLOAD_KEY_ALIAS`
  4. `*_UPLOAD_KEY_PASSWORD`
  5. `REVENUECAT_ANDROID_KEY` (`goog_...`)

### 2.2 กฎเหล็กของไฟล์ `.aab` สำหรับ Google Play Store
- **ห้ามมี Sandbox / Fake Purchase UI** หลงเหลืออยู่ในเวอร์ชันขายจริง (`PAYWALL_ENABLED = true` ตลอด)
- **สิทธิ์ Android (`AndroidManifest.xml`):**
  - ต้องมี `com.android.vending.BILLING` (มาพร้อม `react-native-purchases`)
  - ตัดสิทธิ์ที่ไม่จำเป็นออกทั้งหมด (เช่น Location ถ้าไม่ได้ใช้)
  - ตัดค่าเฉพาะ Sideload ออก (เช่น `distractionOptimized="true"` สำหรับจอรถ ให้ใส่เฉพาะ `.apk` Sideload โดยใช้ตัวแปร `EXPO_PUBLIC_PAIVATE_STORE_BUILD=1` แยกตอน build `.aab`)
- **ตรวจสอบไฟล์ `.aab` ก่อนอัปโหลดเสมอ:**
  - มีลายเซ็น `META-INF/*.RSA` (ไม่ใช่ debug keystore)
  - มี `BILLING` permission
  - `versionCode` เพิ่มขึ้นทุกครั้งที่อัปโหลด

---

## ขั้นที่ 3: อัปโหลด `.aab` แรกเข้า Internal Testing & สร้างสินค้า (Monetization)

> **ข้อควรรู้สำคัญ:** ใน Google Play Console **ต้องอัปโหลดไฟล์ `.aab` แรกเข้า `การทดสอบภายใน (Internal testing)` ก่อน** เมนูสร้างสินค้า (`การสมัครใช้บริการ` / `ผลิตภัณฑ์ในแอป`) ถึงจะปลดล็อกให้ใช้งานได้!

1. **สร้างแอปใหม่ (Create app):** ตั้งชื่อแอป, ภาษาเริ่มต้น, เลือก `แอป` + `ฟรี`
2. **อัปโหลด `.aab` เข้า `การทดสอบภายใน (Internal testing)`:**
   - `ทดสอบและเผยแพร่ → การทดสอบ → การทดสอบภายใน → สร้างรุ่นใหม่`
   - อัปโหลดไฟล์ `.aab` → กดเผยแพร่ให้ผู้ทดสอบภายใน
   - แท็บ **`ผู้ทดสอบ`** → สร้างรายการ `Owner` ใส่ Gmail ตัวเอง → ติ๊กถูกหน้า `Owner` → กด **`บันทึก`**
3. **สร้างสินค้าใน `สร้างรายได้ด้วย Play (Monetize with Play)`:**
   - **แบบสมัครรายเดือน (Subscriptions):**
     - สร้าง Product ID (เช่น `paivate_vip`)
     - สร้าง Base Plan ID (เช่น `monthly-base`), รอบบิล `รายเดือน (Monthly)`, ต่ออายุอัตโนมัติ, ตั้งราคาทุกประเทศ (174 ประเทศ) → กด **`เปิดใช้งาน (Activate)`**
   - **แบบซื้อครั้งเดียวตลอดชีพ (One-time products / In-app products):**
     - สร้าง Product ID (เช่น `paivate_vip_lifetime`), ตั้งราคาทุกประเทศ (174 ประเทศ) → กด **`เปิดใช้งาน (Activate)`**
4. **เปิด `การทดสอบใบอนุญาต (License testing)`:**
   - ไปที่เมนูซ้าย **`การตั้งค่า (Settings)` → `การทดสอบใบอนุญาต (License testing)`**
   - ติ๊กเลือกรายการอีเมล `Owner` + เลือกการตอบกลับ `RESPOND_NORMALLY` → **`บันทึก`**
   - *(ผลลัพธ์: เวลากดซื้อในแอปด้วยบัญชีนี้ จะมีบัตร **`Test card, always approves`** ให้กดซื้อทดสอบฟรี ไม่ตัดเงินจริง)*

---

## ขั้นที่ 4: เชื่อม Google Cloud Service Account ↔ Play Console ↔ RevenueCat

### 4.1 ฝั่ง Google Cloud (`console.cloud.google.com`)
1. สร้างโปรเจกต์ใหม่ (เช่น `paivate-517310`)
2. เข้า **`APIs & Services → Library`** → ค้นหาและกด **Enable** API ชื่อ:
   - **`Google Play Android Developer API`** (`androidpublisher.googleapis.com`)
3. เข้า **`IAM & Admin → Service Accounts`** → กด **`+ Create Service Account`**:
   - ตั้งชื่อ (เช่น `revenuecat-paivate`) → กดสร้าง
   - กดเข้าไปที่ Service Account → แท็บ **`Keys`** → **`Add Key → Create new key → JSON`** → ดาวน์โหลดเก็บไฟล์ `.json` ไว้ (ห้าม commit เข้า Git)
   - ก๊อปปี้อีเมล Service Account (`...@<project>.iam.gserviceaccount.com`)

### 4.2 ฝั่ง Google Play Console (ให้สิทธิ์ Service Account)
1. ไปที่ **`ผู้ใช้และสิทธิ์ (Users and permissions)`** → กด **`เชิญผู้ใช้ใหม่ (Invite new users)`**
2. วางอีเมล Service Account จากข้อ 4.1
3. แท็บ **`สิทธิ์ของแอป (App permissions)`** → เพิ่มแอป → ติ๊กให้สิทธิ์อย่างน้อย:
   - ✅ **ดูข้อมูลทางการเงิน (View financial data)**
   - ✅ **จัดการคำสั่งซื้อและการสมัครใช้บริการ (Manage orders and subscriptions)**
   - *(และดูข้อมูลแอป/รุ่นได้ตามแนะนำของ RevenueCat)*
4. กด **`เชิญผู้ใช้`**

### 4.3 ฝั่ง RevenueCat (`app.revenuecat.com`)
1. สร้าง Project → เพิ่ม App (`Google Play Store`) ใส่ Package Name (เช่น `com.noteratcha.paivate`)
2. อัปโหลดไฟล์ **Service Account Credentials JSON** → กด `Save changes`
   - **Gotcha สำคัญ:** หลังเชิญ Service Account ใน Play Console **ต้องรอ Google ซิงก์สิทธิ์ประมาณ 30–60 นาที** ช่วงแรกจะขึ้นสีแดง `Unable to validate` ไม่ต้องตกใจ! รอสักพักแล้วกด **`Check again`** จะเปลี่ยนเป็น **`✔ Valid credentials`** เอง
3. ตั้งค่า **Project Settings / App Settings:**
   - **Restore behavior:** ถ้าต้องการให้สิทธิ์ **ใช้ได้ทีละ 1 เครื่อง** (ย้ายเครื่องได้) ให้เลือก **`Transfer to new App User ID`**
4. ตั้งค่า **Product Catalog (ครบ 3 ส่วน):**
   - **Products:** เพิ่มสินค้าให้ ID ตรง Play Console เป๊ะ (`<sub_id>:<base_plan_id>` เช่น `paivate_vip:monthly-base` และ `<one_time_id>` เช่น `paivate_vip_lifetime`)
   - **Entitlements:** สร้าง Entitlement (เช่น `vip`) แล้วผูกสินค้าทุกตัวเข้าไป
   - **Offerings:** สร้าง Offering `default` (ตั้งเป็น Current) → เพิ่ม Package `$rc_monthly` (ผูก Monthly product) และ `$rc_lifetime` (ผูก Lifetime product)
5. ก๊อปปี้ **Public Android API Key (`goog_...`)** ไปใส่ใน GitHub Secrets ของโปรเจกต์

---

## ขั้นที่ 5: ตั้งค่าแอปใน Play Console ให้ครบ (9 ข้อ + Trader + Advertising ID)

| ลำดับ | หัวข้อใน Play Console | แนวทางการกรอกสำหรับแอปที่ขาย VIP (ไม่มีโฆษณา / ไม่มีระบบล็อกอิน) |
|---|---|---|
| 1 | **นโยบายความเป็นส่วนตัว** | ใส่ลิงก์เว็บสาธารณะที่มี HTTPS เช่น `https://<domain>/privacy` |
| 2 | **การเข้าถึงแอป** | `ฟังก์ชันทั้งหมดพร้อมใช้งานโดยไม่มีการจำกัดการเข้าถึง` *(หรือระบุขั้นตอนถ้าต้องล็อกอิน)* |
| 3 | **โฆษณา** | `ไม่ แอปของฉันไม่มีโฆษณา` |
| 4 | **การจัดประเภทเนื้อหา (IARC)** | ตอบตามจริง *(ถ้าเป็นเว็บเบราว์เซอร์ ข้อ "เป็นเว็บเบราว์เซอร์หรือเครื่องมือค้นหาใช่ไหม" ตอบ **`ใช่`**)* |
| 5 | **กลุ่มเป้าหมาย** | เลือก **`18 ปีขึ้นไป`** *(หลีกเลี่ยงนโยบาย Families สำหรับแอปทั่วไป/เบราว์เซอร์)* |
| 6 | **ความปลอดภัยของข้อมูล (Data safety)** | ดูรายละเอียดด้านล่าง (สำคัญมาก!) |
| 7 | **แอปรัฐบาล / การเงิน / สุขภาพ / ข่าว** | ตอบ **`ไม่`** ทั้งหมด (ถ้าไม่เกี่ยวข้อง) |
| 8 | **สถานะผู้ค้า (App-level trader status)** | เลือก **`ใช่ สถานะผู้ค้าของฉันมีผลกับแอปนี้`** (เพราะมีการขาย IAP/VIP) + ใส่ลิงก์ข้อกำหนด `https://<domain>/terms` |
| 9 | **การประกาศรหัสโฆษณา (Advertising ID)** | สำหรับ Android 13+: ถ้าไม่ได้ยิงโฆษณา เลือก **`ไม่`** → บันทึก *(ถ้าลืมข้อนี้จะกดส่งรีวิวไม่ได้!)* |
| 10 | **การตั้งค่าร้านค้า (Store settings)** | หมวดหมู่ให้ตรงจริง (เช่น `การสื่อสาร`) + **แท็กเลือกเฉพาะที่แอปทำได้จริงเท่านั้น** (ห้ามติ๊กแท็กที่ไม่มี เช่น `เครื่องมือจัดการรหัสผ่าน`) + กรอกอีเมล & เว็บไซต์ |
| 11 | **ข้อมูลสินค้าใน Store (Store listing)** | ภาพทั้งหมดต้อง **ปลอดโลโก้/เครื่องหมายการค้าของบุคคลที่สาม**: Icon `512×512`, Feature Graphic `1024×500` (24-bit RGB PNG), Phone Screenshots (`1080×1920`), Tablet Screenshots (`1920×1080`) |

### สูตรตอบ Data Safety (ข้อ 6) สำหรับแอปที่ใช้ RevenueCat + Google Play Billing (ไม่มีระบบบัญชี)
- **รวบรวมหรือแชร์ข้อมูลหรือไม่:** **`ใช่`**
- **เข้ารหัสระหว่างส่งหรือไม่:** **`ใช่`** (HTTPS/TLS)
- **วิธีการสร้างบัญชี:** ติ๊ก **`แอปของฉันไม่อนุญาตให้ผู้ใช้สร้างบัญชี`** → ข้อย่อย *"เข้าสู่แอปด้วยบัญชีที่สร้างนอกแอปได้ไหม"* ตอบ **`ไม่`**
- **ตัวเลือกขอลบข้อมูล (ไม่บังคับ):** **`ใช่`** + ใส่ลิงก์ `https://<domain>/privacy`
- **ประเภทข้อมูลที่ติ๊ก (แค่ 2 ตัวเท่านั้น):**
  1. `ข้อมูลทางการเงิน → ประวัติการซื้อ (Purchase history)`
  2. `รหัสอุปกรณ์หรือรหัสอื่นๆ (Device or other IDs)`
- **ตั้งค่าข้างในทั้ง 2 ตัวเหมือนกัน:**
  - `รวบรวม` (Collected) อย่างเดียว *(ห้ามติ๊ก แชร์)* · ประมวลผลชั่วคราว: **`ไม่`** · **`จำเป็นต้องระบุ`** · วัตถุประสงค์: **`การทำงานของแอป (App functionality)`**

---

## ขั้นที่ 6: ทดสอบซื้อจริงผ่าน Internal Testing (และวิธีแก้ปัญหาที่พบบ่อย)

### Gotcha ยอดฮิต: เปิดลิงก์ทดสอบภายในแล้วขึ้น `"ไม่พบรายการ" (Item not found)`
เกิดจาก 4 สาเหตุนี้ — แก้ตามลำดับหาย 100%:
1. **เปิดลิงก์ผ่าน LINE / แอปแชท** → ต้องกดเปิดใน **Chrome** ที่ล็อกอินด้วย Gmail ผู้ทดสอบ (`noteratcha@gmail.com`) หรือกดเปิดลิงก์ `https://play.google.com/apps/internaltest/...` บน **Chrome ในคอม** แล้วกดปุ่ม **`Accept invite`** ให้ขึ้น `"You're a tester for <package> (unreviewed)"` ก่อน
2. **เปิดลิงก์ดาวน์โหลดบนเว็บคอมแล้วขึ้น `Not Found`** → เป็นเรื่องปกติ! แอปทดสอบภายในที่ยังไม่ผ่านรีวิวจะโหลดได้เฉพาะใน **แอป Play Store บนมือถือ** เท่านั้น
3. **แคชของ Google Play Store บนมือถือ** → ไปที่ `การตั้งค่ามือถือ → แอป → Google Play Store → ที่เก็บข้อมูล → ล้างแคช (Clear cache)` แล้วรอ 2–5 นาทีหลังกด Accept invite จากนั้นเปิดลิงก์ใหม่
4. **มีไฟล์ `.apk` Sideload ตัวเดิมค้างในเครื่อง** → **ต้องถอนการติดตั้ง `.apk` เดิมออกก่อน** Play Store ถึงจะติดตั้งรุ่น `.aab` ทับได้

### เช็กลิสต์ตอนทดสอบซื้อ VIP จริง
- [ ] หน้า Paywall โหลดราคาจริงจาก Google Play Store ขึ้นมาครบทุกแพ็กเกจ
- [ ] หน้าต่างจ่ายเงิน Google Play แสดง **`บัตรทดสอบ (อนุมัติเสมอ) / Test card, always approves`**
- [ ] กดซื้อสำเร็จ → แอปปลดล็อก VIP ทันที
- [ ] กด **กู้คืนการซื้อ (Restore)** ทำงานปกติ + มียอดขึ้นใน RevenueCat (`Customers`)

---

## ขั้นที่ 7: Closed Testing (12 คน × 14 วัน) & ทริก Google Group

บัญชีบุคคลธรรมดาต้องผ่าน **Closed Testing อย่างน้อย 12 คน ต่อเนื่อง 14 วัน** ก่อนปลดล็อกสิทธิ์เปิดขายจริง (`Production`)

### ทริกใช้ Google Group แทนการขออีเมลทีละคน (ง่ายกว่า 10 เท่า!)
1. เข้า **[groups.google.com](https://groups.google.com)** → กด **`+ สร้างกลุ่ม`**
   - ตั้งชื่อ + อีเมลกลุ่ม เช่น `<app>-testers@googlegroups.com`
   - ตั้งค่าความเป็นส่วนตัว:
     - ค้นหากลุ่มได้: **`ทุกคนบนเว็บ`**
     - เข้าร่วมกลุ่มได้: **`ทุกคนบนเว็บสามารถเข้าร่วมได้ (Anyone on the web can join)`** *(จุดสำคัญ!)*
     - โพสต์ได้: **`เจ้าของกลุ่มเท่านั้น`** *(กันสแปม)*
2. ใน Play Console → **`การทดสอบแบบปิด` → `จัดการแทร็ก` → แท็บ `ผู้ทดสอบ`** → สลับเป็น **`Google Groups`** → ใส่ `<app>-testers@googlegroups.com` → **`บันทึก`**
3. ในแท็บ **`รุ่นต่างๆ`** → เลือกไฟล์ `.aab` เดิมจากคลัง (`เพิ่มจากคลัง` ไม่ต้องอัปโหลดใหม่) → เลือกประเทศทั้งหมด → ไปที่ **`ภาพรวมการเผยแพร่`** → กด **`ส่งการเปลี่ยนแปลงเข้ารับการตรวจสอบ`**

### แหล่งหาผู้ทดสอบ 12+ คนฟรี & วิธีผ่าน Production ในรอบเดียว
- **แหล่งหาคนเทสต์:**
  1. กลุ่มเฉพาะทางที่ตรงกับกลุ่มเป้าหมายแอป (เช่น กลุ่ม Facebook รถ EV / AI Box) — ได้ฟีดแบ็กจริงดีที่สุด
  2. **Reddit `r/AndroidClosedTesting`** — ระบบ Test-for-Test ของนักพัฒนาทั่วโลก ครบ 12–20 คนใน 1–2 วัน
  3. เพื่อน / ครอบครัว / เพื่อนร่วมงาน (คนละเครื่อง Android + คนละ Gmail แนะนำเผื่อไว้ 15–20 คน)
- **เคล็ดลับผ่าน Production รอบเดียว:**
  - ขอให้ผู้ทดสอบ **ติดตั้งแอปทิ้งไว้ครบ 14 วันต่อเนื่อง** (ห้ามลบก่อน) และเปิดเล่นบ้าง 2–3 ครั้ง
  - เก็บฟีดแบ็กสั้นๆ จากผู้ทดสอบ 2–3 ข้อไว้ตอบแบบสอบถามตอนกดขอสิทธิ์ **Production**

---

## ภาคผนวก: ข้อมูลอ้างอิงเฉพาะโปรเจกต์ PaiVate (Archive)

| รายการ | ค่าที่ตั้งไว้จริง |
|---|---|
| **Package Name / Bundle ID** | `com.noteratcha.paivate` |
| **Play Console Developer ID** | `6072098336849922681` (`NoteRatcha`) |
| **Play Console App ID** | `4974632057042018497` (`PaiVate: Private Browser`) |
| **First Store Release Build** | `v2026.1210.0842` (`versionCode 40`, `60.42 MB` `.aab`, Play download ~`13.4–36 MB`) |
| **VIP Subscription Product** | `paivate_vip` · Base Plan `monthly-base` (`$3` USD / เดือน · 174 ประเทศ) |
| **VIP Lifetime Product** | `paivate_vip_lifetime` (`$10` USD จ่ายครั้งเดียว · 174 ประเทศ) |
| **RevenueCat Project / App** | `PaiVate` (`f1ce208b` / `app40468335d8`) · Entitlement `vip` · Offering `default` · Restore `Transfer to new App User ID` |
| **Google Cloud Project** | `paivate-517310` · Service Account `revenuecat-paivate@paivate-517310.iam.gserviceaccount.com` |
| **Google Group (Closed Testing)** | `paivate-testers@googlegroups.com` (`https://groups.google.com/g/paivate-testers`) |
| **Web Opt-in / Play Store Links** | `https://play.google.com/apps/testing/com.noteratcha.paivate` · `https://play.google.com/store/apps/details?id=com.noteratcha.paivate` |
| **Internal Testing Link** | `https://play.google.com/apps/internaltest/4700844857147825563` |
| **Portal / Privacy / Terms** | `https://paivate.vercel.app` · `/privacy` · `/terms` |
| **Local Keystore & Releases** | `%LOCALAPPDATA%\PaiVate\keystore\` · `%LOCALAPPDATA%\PaiVate\releases\` |
