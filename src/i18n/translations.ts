import type { AppLanguage } from '../types';

export interface TranslationStrings {
  appName: string;
  searchOrEnterUrl: string;
  newTab: string;
  privateTab: string;
  normalTabs: string;
  privateTabs: string;
  quickBurn: string;
  quickBurnConfirmTitle: string;
  quickBurnConfirmMessage: string;
  quickBurnDone: string;
  cancel: string;
  confirm: string;
  delete: string;
  save: string;
  add: string;
  edit: string;
  done: string;
  close: string;
  open: string;
  // Speed Dial & Categorized Apps
  speedDialTitle: string;
  addShortcut: string;
  editShortcut: string;
  shortcutTitle: string;
  shortcutUrl: string;
  shortcutCategory: string;
  categoryAll: string;
  categoryMaps: string;
  categoryVideo: string;
  categoryStreaming: string;
  categorySocial: string;
  categoryOther: string;
  emptyCategoryShortcuts: string;
  privateModeBannerTitle: string;
  privateModeBannerDesc: string;
  // Menu
  menu: string;
  toolbarSplit: string;
  toolbarTabs: string;
  toolbarApps: string;
  quickBookmark: string;
  quickBookmarked: string;
  quickDesktop: string;
  quickMobile: string;
  quickFind: string;
  bookmarks: string;
  history: string;
  settings: string;
  addBookmark: string;
  removeBookmark: string;
  desktopSite: string;
  mobileSite: string;
  reload: string;
  share: string;
  // Find in Page
  findInPage: string;
  findInPagePlaceholder: string;
  findNext: string;
  findPrevious: string;
  // Site Info
  siteInfoTitle: string;
  connectionSecure: string;
  connectionSecureDesc: string;
  connectionNotSecure: string;
  connectionNotSecureDesc: string;
  enabledLabel: string;
  disabledLabel: string;
  // Bookmarks
  allBookmarks: string;
  folders: string;
  newFolder: string;
  folderName: string;
  bookmarkTitle: string;
  bookmarkUrl: string;
  noFolder: string;
  emptyBookmarks: string;
  // History
  searchHistory: string;
  clearAllHistory: string;
  clearHistoryConfirmTitle: string;
  clearHistoryConfirmMessage: string;
  emptyHistory: string;
  // Settings
  generalSection: string;
  privacySection: string;
  appearanceSection: string;
  mediaSection: string;
  searchEngine: string;
  language: string;
  theme: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  adBlocker: string;
  adBlockerDesc: string;
  appLock: string;
  appLockDesc: string;
  appLockUnavailable: string;
  privacyBlur: string;
  privacyBlurDesc: string;
  backgroundAudio: string;
  backgroundAudioDesc: string;
  carMode: string;
  carModeDesc: string;
  splitView: string;
  exitSplitView: string;
  swapSplitSides: string;
  splitDividerLabel: string;
  splitFeatureTitle: string;
  splitFeatureDesc: string;
  splitFeatureStart: string;
  splitFeatureActive: string;
  proBadge: string;
  premiumRequiredTitle: string;
  premiumRequiredDesc: string;
  mapsNavAppOnlyTitle: string;
  mapsNavAppOnlyDesc: string;
  stayInSplitScreen: string;
  openGoogleMapsApp: string;
  locationDisclosureTitle: string;
  locationDisclosureBody: string;
  locationDisclosureAgree: string;
  locationDisclosureDecline: string;
  splitPickerTitle: string;
  splitPane1: string;
  splitPane2: string;
  chooseSplitApp: string;
  splitPickerCustomPlaceholder: string;
  splitPickerBookmarks: string;
  goBack: string;
  // VIP Billing & Daily 1-Hour Quota
  vipSection: string;
  vipBadge: string;
  vipTitle: string;
  vipSubtitle: string;
  vipStatusFree: string;
  vipStatusActive: string;
  vipStatusLifetime: string;
  vipRenewsUntil: string;
  vipUpgradeButton: string;
  vipManageSubscription: string;
  vipRestorePurchases: string;
  vipRestoreSuccess: string;
  vipRestoreEmpty: string;
  vipPurchaseSuccessTitle: string;
  vipPurchaseSuccessSandbox: string;
  vipPurchaseSuccessStore: string;
  vipNotReadyMessage: string;
  vipPlanWeekly: string;
  vipPlanMonthly: string;
  vipPlanYearly: string;
  vipPlanLifetime: string;
  vipPerWeek: string;
  vipPerMonth: string;
  vipPerYear: string;
  vipOneTimePayment: string;
  vipBadgeBestValue: string;
  vipBadgeOneTime: string;
  vipSave87: string;
  vipBenefitUnlimited: string;
  vipBenefitSplit: string;
  vipBenefitCarMode: string;
  vipBenefitCrossDevice: string;
  vipSubscribeCta: string;
  vipLegalNotice: string;
  privacyPolicy: string;
  termsOfService: string;
  dailyQuotaLabel: string;
  dailyQuotaRemaining: string;
  dailyQuotaFiveMinWarning: string;
  dailyQuotaReachedTitle: string;
  dailyQuotaReachedDesc: string;
  dailyQuotaResetCountdown: string;
  dailyQuotaClockWarning: string;
  vipOpenSettings: string;
  vipSandboxTitle: string;
  vipSandboxDesc: string;
  vipSandboxEnforceToggle: string;
  vipSandboxSim5Min: string;
  vipSandboxSimExpired: string;
  vipSandboxResetFree: string;
  blockedCount: string;
  versionLabel: string;
  // Privacy & Lock
  appLockedTitle: string;
  appLockedSubtitle: string;
  unlockWithBiometrics: string;
  authPrompt: string;
  // WebView Errors & Edge cases
  pageLoadErrorTitle: string;
  pageLoadErrorDesc: string;
  retry: string;
  openExternalAppTitle: string;
  openExternalAppMessage: string;
  downloadFileTitle: string;
  downloadFileMessage: string;
  openInSafari: string;
  noOpenTabs: string;
  // GAC / AION 2-Screen Split Launcher
  gacSplitBannerTitle: string;
  gacSplitBannerDesc: string;
  gacSplitActionBtn: string;
  gacSplitNotInstalledTitle: string;
  gacSplitNotInstalledDesc: string;
  gacSplitDownloadGac: string;
  gacSplitDownloadAion: string;
  gacSplitIosTitle: string;
  gacSplitIosDesc: string;
  navSplitBannerTitle: string;
  navSplitBannerDesc: string;
  navSplitNotInstalledTitle: string;
  navSplitNotInstalledDesc: string;
  navSplitDownloadMaps: string;
  navSplitDownloadWaze: string;
}

const th: TranslationStrings = {
  appName: 'PaiVate',
  searchOrEnterUrl: 'ค้นหาหรือพิมพ์ที่อยู่เว็บ',
  newTab: 'แท็บใหม่',
  privateTab: 'แท็บส่วนตัว',
  normalTabs: 'แท็บปกติ',
  privateTabs: 'ส่วนตัว',
  quickBurn: 'ลบข้อมูลด่วน',
  quickBurnConfirmTitle: 'ลบข้อมูลส่วนตัวทั้งหมด?',
  quickBurnConfirmMessage:
    'แท็บส่วนตัวทั้งหมด แคช และคุกกี้ชั่วคราวจะถูกลบทันที',
  quickBurnDone: 'ลบข้อมูลส่วนตัวเรียบร้อยแล้ว',
  cancel: 'ยกเลิก',
  confirm: 'ยืนยัน',
  delete: 'ลบ',
  save: 'บันทึก',
  add: 'เพิ่ม',
  edit: 'แก้ไข',
  done: 'เสร็จสิ้น',
  close: 'ปิด',
  open: 'เปิด',
  speedDialTitle: 'เว็บแอปแยกหมวดหมู่',
  addShortcut: 'เพิ่มทางลัด',
  editShortcut: 'แก้ไขทางลัด',
  shortcutTitle: 'ชื่อเว็บไซต์',
  shortcutUrl: 'URL (เช่น wikipedia.org)',
  shortcutCategory: 'หมวดหมู่',
  categoryAll: 'ทั้งหมด',
  categoryMaps: 'แผนที่ & เดินทาง',
  categoryVideo: 'เพลง & วิดีโอ',
  categoryStreaming: 'ดูหนัง & ซีรีส์',
  categorySocial: 'โซเชียล & ค้นหา',
  categoryOther: 'อื่น ๆ',
  emptyCategoryShortcuts: 'ยังไม่มีเว็บแอปในหมวดนี้ แตะ + เพื่อเพิ่มทางลัด',
  privateModeBannerTitle: 'โหมดท่องเว็บส่วนตัว',
  privateModeBannerDesc:
    'ไม่บันทึกประวัติการเข้าชม แคช หรือคุกกี้ของแท็บนี้',
  menu: 'เมนู',
  toolbarSplit: 'แบ่งจอ',
  toolbarTabs: 'แท็บ',
  toolbarApps: 'เลือกแอป',
  quickBookmark: 'บุ๊กมาร์ก',
  quickBookmarked: 'บันทึกแล้ว',
  quickDesktop: 'เดสก์ท็อป',
  quickMobile: 'มือถือ',
  quickFind: 'ค้นหา',
  bookmarks: 'บุ๊กมาร์ก',
  history: 'ประวัติการเข้าชม',
  settings: 'ตั้งค่า',
  addBookmark: 'เพิ่มในบุ๊กมาร์ก',
  removeBookmark: 'ลบออกจากบุ๊กมาร์ก',
  desktopSite: 'ขอเว็บไซต์เดสก์ท็อป',
  mobileSite: 'ขอเว็บไซต์มือถือ',
  reload: 'โหลดซ้ำ',
  share: 'แชร์',
  findInPage: 'ค้นหาในหน้าเว็บ',
  findInPagePlaceholder: 'พิมพ์คำที่ต้องการค้นหา...',
  findNext: 'ผลลัพธ์ถัดไป',
  findPrevious: 'ผลลัพธ์ก่อนหน้า',
  siteInfoTitle: 'ข้อมูลเว็บไซต์และความปลอดภัย',
  connectionSecure: 'การเชื่อมต่อปลอดภัย (HTTPS)',
  connectionSecureDesc: 'ข้อมูลระหว่างอุปกรณ์ของคุณกับเว็บไซต์นี้ถูกเข้ารหัส',
  connectionNotSecure: 'การเชื่อมต่อไม่ปลอดภัย (HTTP)',
  connectionNotSecureDesc: 'เว็บไซต์นี้ไม่ได้เข้ารหัสการเชื่อมต่อ หลีกเลี่ยงการกรอกรหัสผ่าน',
  enabledLabel: 'เปิดใช้งาน',
  disabledLabel: 'ปิดใช้งาน',
  allBookmarks: 'ทั้งหมด',
  folders: 'โฟลเดอร์',
  newFolder: 'สร้างโฟลเดอร์',
  folderName: 'ชื่อโฟลเดอร์',
  bookmarkTitle: 'ชื่อบุ๊กมาร์ก',
  bookmarkUrl: 'ที่อยู่ URL',
  noFolder: 'ไม่มีโฟลเดอร์',
  emptyBookmarks: 'ยังไม่มีบุ๊กมาร์กในหมวดนี้',
  searchHistory: 'ค้นหาประวัติการเข้าชม...',
  clearAllHistory: 'ล้างประวัติทั้งหมด',
  clearHistoryConfirmTitle: 'ล้างประวัติทั้งหมด?',
  clearHistoryConfirmMessage: 'รายการประวัติการเข้าชมทั้งหมดจะถูกลบถาวร',
  emptyHistory: 'ยังไม่มีประวัติการเข้าชม',
  generalSection: 'ทั่วไป',
  privacySection: 'ความเป็นส่วนตัวและความปลอดภัย',
  appearanceSection: 'การแสดงผล',
  mediaSection: 'สื่อและ CarPlay',
  searchEngine: 'เครื่องมือค้นหา',
  language: 'ภาษา (Language)',
  theme: 'ธีม',
  themeSystem: 'ตามระบบ',
  themeLight: 'สว่าง',
  themeDark: 'มืด',
  adBlocker: 'บล็อกโฆษณาและตัวติดตาม',
  adBlockerDesc: 'กรองโดเมนโฆษณาและซ่อนแบนเนอร์รบกวน',
  appLock: 'ล็อกแอปด้วย Face ID / รหัสผ่าน',
  appLockDesc: 'ยืนยันตัวตนทุกครั้งที่เปิดแอป',
  appLockUnavailable: 'อุปกรณ์นี้ไม่รองรับการยืนยันตัวตนของระบบ',
  privacyBlur: 'เบลอหน้าจอใน App Switcher',
  privacyBlurDesc: 'ซ่อนเนื้อหาอัตโนมัติเมื่อสลับไปแอปอื่น',
  backgroundAudio: 'เล่นเสียงเบื้องหลัง & AirPlay',
  backgroundAudioDesc: 'เล่นเสียงจากเว็บต่อเมื่อล็อกจอ และรองรับส่งภาพ/เสียงผ่าน AirPlay (CarPlay)',
  carMode: 'โหมดหน้าจอรถ (Landscape / ปุ่มใหญ่)',
  carModeDesc: 'ขยายปุ่มกดและแถบควบคุมให้แตะง่ายบนจอรถขนาดใหญ่ (เปิดอัตโนมัติเมื่อจอแนวนอนกว้าง)',
  splitView: 'แบ่ง 2 จอ (เลือกเว็บแอปอิสระ)',
  exitSplitView: 'ปิดโหมด 2 จอ',
  swapSplitSides: 'สลับฝั่งจอ',
  splitDividerLabel: 'ลากเพื่อปรับขนาดจอ',
  splitFeatureTitle: 'แบ่ง 2 จอ',
  splitFeatureDesc: 'เปิด 2 เว็บแอปพร้อมกันในจอเดียว เลือกเปลี่ยนจอ 1 และจอ 2 ได้อิสระ',
  splitFeatureStart: 'เริ่มใช้งาน',
  splitFeatureActive: 'กำลังใช้งาน · แตะเพื่อปิด',
  proBadge: 'PRO',
  premiumRequiredTitle: 'ฟีเจอร์สำหรับสมาชิก PaiVate Pro',
  premiumRequiredDesc: 'สมัครสมาชิก PaiVate Pro เพื่อใช้งานแบ่ง 2 จอ',
  mapsNavAppOnlyTitle: 'นำทางพร้อมเสียงมีเฉพาะในแอป Google Maps',
  mapsNavAppOnlyDesc: 'ในโหมด 2 จอยังดูเส้นทางและตำแหน่งปัจจุบัน (จุดสีฟ้า) ได้ปกติ หากต้องการเสียงบอกเลี้ยว ให้เปิดแอป Google Maps — บน Android แอปจะเปิดข้าง PaiVate พร้อมเส้นทางเดิม ดู YouTube ต่อได้',
  stayInSplitScreen: 'อยู่ใน 2 จอต่อ',
  openGoogleMapsApp: 'เปิดแอป Google Maps',
  locationDisclosureTitle: 'ขออนุญาตเข้าถึงตำแหน่งที่ตั้งสำหรับแผนที่',
  locationDisclosureBody:
    'PaiVate ต้องการเข้าถึงตำแหน่งที่ตั้งขณะเปิดแอป (Foreground Location) เพื่อแสดงจุดตำแหน่งปัจจุบันและเส้นทางบนหน้าเว็บแผนที่ (เช่น Google Maps) ในโหมดแบ่ง 2 จอเท่านั้น\n\nPaiVate ไม่ติดตามตำแหน่งเบื้องหลัง ไม่เก็บหรือส่งข้อมูลตำแหน่งไปยังเซิร์ฟเวอร์อื่น และปิดการเข้าถึงตำแหน่งอัตโนมัติในโหมดส่วนตัว',
  locationDisclosureAgree: 'ยินยอมและดำเนินการต่อ',
  locationDisclosureDecline: 'ไม่ใช่ตอนนี้',
  splitPickerTitle: 'เลือกแอปสำหรับโหมด 2 จอ',
  splitPane1: 'จอ 1',
  splitPane2: 'จอ 2',
  chooseSplitApp: 'เปลี่ยนแอปจอ 1 / จอ 2',
  splitPickerCustomPlaceholder: 'พิมพ์ชื่อเว็บหรือคำค้นหาสำหรับจอนี้...',
  splitPickerBookmarks: 'บุ๊กมาร์กของคุณ',
  goBack: 'ย้อนกลับ',
  vipSection: 'สมาชิก PaiVate VIP',
  vipBadge: 'VIP',
  vipTitle: 'อัปเกรดเป็น PaiVate VIP',
  vipSubtitle: 'ใช้งานเต็มระบบไม่จำกัดเวลา 24 ชม. ทั้งมือถือและจอรถ',
  vipStatusFree: 'แพ็กเกจฟรี (จำกัดวันละ 1 ชม.)',
  vipStatusActive: 'สมาชิก PaiVate VIP ใช้งานอยู่',
  vipStatusLifetime: 'PaiVate VIP ตลอดชีพ',
  vipRenewsUntil: 'ใช้งานได้ถึง',
  vipUpgradeButton: 'สมัคร VIP',
  vipManageSubscription: 'จัดการการสมัครสมาชิก',
  vipRestorePurchases: 'กู้คืนการซื้อ',
  vipRestoreSuccess: 'กู้คืนสิทธิ์ PaiVate VIP เรียบร้อยแล้ว',
  vipRestoreEmpty: 'ไม่พบประวัติการสมัคร VIP ที่ยังใช้งานอยู่ในบัญชีนี้',
  vipPurchaseSuccessTitle: 'ปลดล็อก PaiVate VIP สำเร็จ!',
  vipPurchaseSuccessSandbox: 'เปิดสิทธิ์ทดสอบ (Sandbox) เรียบร้อยแล้ว ใช้งานได้ไม่จำกัดเวลา',
  vipPurchaseSuccessStore: 'ขอบคุณที่สนับสนุน PaiVate สิทธิ์ VIP ของคุณเปิดใช้งานแล้ว',
  vipNotReadyMessage: 'ระบบชำระเงิน Google Play กำลังเตรียมเปิดให้บริการเร็ว ๆ นี้',
  vipPlanWeekly: 'รายสัปดาห์',
  vipPlanMonthly: 'รายเดือน',
  vipPlanYearly: 'รายปี',
  vipPlanLifetime: 'ตลอดชีพ',
  vipPerWeek: '/ สัปดาห์',
  vipPerMonth: '/ เดือน',
  vipPerYear: '/ ปี',
  vipOneTimePayment: 'จ่ายครั้งเดียว',
  vipBadgeBestValue: 'คุ้มสุด · ประหยัด 87%',
  vipBadgeOneTime: 'จ่ายครั้งเดียวจบ',
  vipSave87: 'เฉลี่ยเพียง ฿25/เดือน',
  vipBenefitUnlimited: 'ใช้งานไม่จำกัดเวลา 24 ชม./วัน (ไม่ติดจำกัด 1 ชม.)',
  vipBenefitSplit: 'แบ่ง 2 จอเลือกเว็บแอปอิสระทั้งจอ 1 และจอ 2',
  vipBenefitCarMode: 'โหมดหน้าจอรถ (AION V / Car Screen) เต็มรูปแบบ',
  vipBenefitCrossDevice: 'ตรวจสอบการชำระเงินและต่ออายุอัตโนมัติ (รองรับสูงสุด 3 เครื่อง)',
  vipSubscribeCta: 'สมัคร VIP ตอนนี้',
  vipLegalNotice: 'แพ็กเกจรายสัปดาห์/รายเดือน/รายปีจะต่ออายุอัตโนมัติผ่าน Google Play / App Store ยกเลิกได้ทุกเมื่อในการตั้งค่าบัญชี แพ็กเกจตลอดชีพชำระครั้งเดียวไม่มีต่ออายุ',
  privacyPolicy: 'นโยบายความเป็นส่วนตัว',
  termsOfService: 'เงื่อนไขการใช้งาน',
  dailyQuotaLabel: 'โควต้าใช้งานฟรีวันนี้',
  dailyQuotaRemaining: 'เหลือ',
  dailyQuotaFiveMinWarning: 'เหลือเวลาใช้งานฟรีวันนี้ 5 นาที · แตะเพื่อสมัคร VIP',
  dailyQuotaReachedTitle: 'ครบโควต้าใช้งานฟรี 1 ชม. วันนี้แล้ว',
  dailyQuotaReachedDesc: 'สมัคร PaiVate VIP เพื่อปลดล็อกใช้งานต่อทันทีโดยไม่จำกัดเวลา หรือรอรีเซ็ตฟรีอัตโนมัติตอนเที่ยงคืน',
  dailyQuotaResetCountdown: 'รีเซ็ตใช้งานฟรีอีกครั้งใน',
  dailyQuotaClockWarning: 'ตรวจพบการปรับเวลาเครื่อง กรุณาเชื่อมต่ออินเทอร์เน็ตเพื่อตรวจสอบเวลาที่ถูกต้อง',
  vipOpenSettings: 'ตั้งค่า',
  vipSandboxTitle: 'โหมดทดสอบ VIP & โควต้า 1 ชม. (Sandbox)',
  vipSandboxDesc: 'ใช้ทดสอบหน้าจ่ายเงินและระบบจับเวลาก่อนเชื่อม Google Play จริง (ซ่อนอัตโนมัติเมื่อเปิดขายจริง)',
  vipSandboxEnforceToggle: 'เปิดบังคับจำกัดเวลาฟรี 1 ชม./วัน',
  vipSandboxSim5Min: 'จำลองเหลือ 5 นาที',
  vipSandboxSimExpired: 'จำลองครบ 1 ชม.',
  vipSandboxResetFree: 'รีเซ็ตเป็น Free (60 นาที)',
  blockedCount: 'บล็อกแล้ว',
  versionLabel: 'เวอร์ชัน',
  appLockedTitle: 'PaiVate ถูกล็อกอยู่',
  appLockedSubtitle: 'ยืนยันตัวตนเพื่อเข้าใช้งานเบราว์เซอร์',
  unlockWithBiometrics: 'ปลดล็อกด้วย Face ID / รหัสผ่าน',
  authPrompt: 'ยืนยันตัวตนเพื่อปลดล็อก PaiVate',
  pageLoadErrorTitle: 'ไม่สามารถเปิดหน้านี้ได้',
  pageLoadErrorDesc: 'ตรวจสอบการเชื่อมต่ออินเทอร์เน็ตหรือที่อยู่เว็บอีกครั้ง',
  retry: 'ลองใหม่',
  openExternalAppTitle: 'เปิดด้วยแอปอื่น?',
  openExternalAppMessage: 'หน้าเว็บนี้ต้องการเปิดลิงก์ภายนอก:',
  downloadFileTitle: 'ดาวน์โหลดไฟล์',
  downloadFileMessage: 'ต้องการเปิดลิงก์ไฟล์นี้ในเบราว์เซอร์ของระบบหรือไม่?',
  openInSafari: 'เปิดภายนอก',
  noOpenTabs: 'ไม่มีแท็บที่เปิดอยู่',
  gacSplitBannerTitle: 'เปิดคู่แอป GAC แบบ 2 จอ',
  gacSplitBannerDesc: 'เปิดแอป GAC / AION คู่กับ PaiVate เพื่อดูแบตเตอรี่และลมล้อสด ๆ ข้างกัน',
  gacSplitActionBtn: 'เปิด 2 จอ',
  gacSplitNotInstalledTitle: 'ยังไม่ได้ติดตั้งแอป GAC / AION',
  gacSplitNotInstalledDesc: 'กรุณาติดตั้งแอป GAC หรือ AION จาก Google Play ก่อน เพื่อให้เปิดคู่ 2 จอดูแบตเตอรี่และลมยางได้',
  gacSplitDownloadGac: 'ดาวน์โหลดแอป GAC',
  gacSplitDownloadAion: 'ดาวน์โหลดแอป AION',
  gacSplitIosTitle: 'เปิดแอป GAC / AION',
  gacSplitIosDesc: 'iPhone ไม่รองรับการแบ่ง 2 จอข้ามแอป ต้องการเปิดหน้าแอป GAC / AION บน App Store หรือไม่?',
  navSplitBannerTitle: 'แอป Google Maps 2 จอ',
  navSplitBannerDesc: 'ใช้แอปแผนที่จริงคู่กับ PaiVate — มีเสียงนำทาง (Google Maps หรือ Waze)',
  navSplitNotInstalledTitle: 'ไม่พบแอปนำทาง',
  navSplitNotInstalledDesc: 'ยังไม่ได้ติดตั้งแอป Google Maps หรือ Waze ในเครื่องนี้ ดาวน์โหลดจาก Google Play ได้เลย',
  navSplitDownloadMaps: 'ดาวน์โหลด Google Maps',
  navSplitDownloadWaze: 'ดาวน์โหลด Waze',
};

const en: TranslationStrings = {
  appName: 'PaiVate',
  searchOrEnterUrl: 'Search or enter website',
  newTab: 'New Tab',
  privateTab: 'Private Tab',
  normalTabs: 'Normal',
  privateTabs: 'Private',
  quickBurn: 'Quick Burn',
  quickBurnConfirmTitle: 'Burn all private data?',
  quickBurnConfirmMessage:
    'All private tabs, cache, and temporary cookies will be wiped immediately.',
  quickBurnDone: 'Private data wiped',
  cancel: 'Cancel',
  confirm: 'Confirm',
  delete: 'Delete',
  save: 'Save',
  add: 'Add',
  edit: 'Edit',
  done: 'Done',
  close: 'Close',
  open: 'Open',
  speedDialTitle: 'App Categories',
  addShortcut: 'Add Shortcut',
  editShortcut: 'Edit Shortcut',
  shortcutTitle: 'Site Name',
  shortcutUrl: 'URL (e.g. wikipedia.org)',
  shortcutCategory: 'Category',
  categoryAll: 'All',
  categoryMaps: 'Maps & Travel',
  categoryVideo: 'Music & Video',
  categoryStreaming: 'Movies & Series',
  categorySocial: 'Social & Search',
  categoryOther: 'Others',
  emptyCategoryShortcuts: 'No apps in this category yet. Tap + to add one.',
  privateModeBannerTitle: 'Private Browsing',
  privateModeBannerDesc:
    'History, cache, and cookies are never saved for this tab.',
  menu: 'Menu',
  toolbarSplit: 'Split',
  toolbarTabs: 'Tabs',
  toolbarApps: 'Apps',
  quickBookmark: 'Bookmark',
  quickBookmarked: 'Saved',
  quickDesktop: 'Desktop',
  quickMobile: 'Mobile',
  quickFind: 'Find',
  bookmarks: 'Bookmarks',
  history: 'History',
  settings: 'Settings',
  addBookmark: 'Add Bookmark',
  removeBookmark: 'Remove Bookmark',
  desktopSite: 'Request Desktop Site',
  mobileSite: 'Request Mobile Site',
  reload: 'Reload',
  share: 'Share',
  findInPage: 'Find in Page',
  findInPagePlaceholder: 'Find text on this page...',
  findNext: 'Next match',
  findPrevious: 'Previous match',
  siteInfoTitle: 'Site & Security Info',
  connectionSecure: 'Connection is secure (HTTPS)',
  connectionSecureDesc: 'Information exchanged with this website is encrypted.',
  connectionNotSecure: 'Connection is not secure (HTTP)',
  connectionNotSecureDesc: 'This site is not encrypted. Avoid entering sensitive passwords.',
  enabledLabel: 'Enabled',
  disabledLabel: 'Disabled',
  allBookmarks: 'All',
  folders: 'Folders',
  newFolder: 'New Folder',
  folderName: 'Folder Name',
  bookmarkTitle: 'Bookmark Title',
  bookmarkUrl: 'URL',
  noFolder: 'No Folder',
  emptyBookmarks: 'No bookmarks here yet',
  searchHistory: 'Search browsing history...',
  clearAllHistory: 'Clear All History',
  clearHistoryConfirmTitle: 'Clear all history?',
  clearHistoryConfirmMessage: 'All browsing history entries will be removed.',
  emptyHistory: 'No browsing history yet',
  generalSection: 'General',
  privacySection: 'Privacy & Security',
  appearanceSection: 'Appearance',
  mediaSection: 'Media & CarPlay',
  searchEngine: 'Search Engine',
  language: 'Language',
  theme: 'Theme',
  themeSystem: 'System',
  themeLight: 'Light',
  themeDark: 'Dark',
  adBlocker: 'Ad & Tracker Blocker',
  adBlockerDesc: 'Filter ad domains and hide intrusive banners',
  appLock: 'Face ID / Passcode Lock',
  appLockDesc: 'Require authentication when launching the app',
  appLockUnavailable: 'Biometric or passcode authentication is unavailable',
  privacyBlur: 'App Switcher Privacy Blur',
  privacyBlurDesc: 'Automatically blur screen when app goes to background',
  backgroundAudio: 'Background Audio & AirPlay',
  backgroundAudioDesc: 'Keep web audio playing when locked and enable AirPlay media (CarPlay)',
  carMode: 'Car Screen Mode (Large Touch UI)',
  carModeDesc: 'Larger buttons and widescreen layout for car displays (auto-enabled on wide landscape)',
  splitView: 'Split Screen (2 Apps Side by Side)',
  exitSplitView: 'Exit Split Screen',
  swapSplitSides: 'Swap sides',
  splitDividerLabel: 'Drag to resize panes',
  splitFeatureTitle: 'Split Screen',
  splitFeatureDesc: 'Run any two web apps side by side and switch Screen 1 or Screen 2 freely.',
  splitFeatureStart: 'Start',
  splitFeatureActive: 'Active · tap to close',
  proBadge: 'PRO',
  premiumRequiredTitle: 'PaiVate Pro feature',
  premiumRequiredDesc: 'Subscribe to PaiVate Pro to use Split Screen.',
  mapsNavAppOnlyTitle: 'Voice navigation is only in the Google Maps app',
  mapsNavAppOnlyDesc: 'This pane still shows routes and your blue-dot location in Split Screen. For turn-by-turn voice guidance, open the Google Maps app — on Android it opens next to PaiVate with the same route, so you can keep watching YouTube.',
  stayInSplitScreen: 'Stay in Split Screen',
  openGoogleMapsApp: 'Open Google Maps App',
  locationDisclosureTitle: 'Location Access for Split-Screen Maps',
  locationDisclosureBody:
    'PaiVate requests foreground location access solely to display your current position and routes on web maps (such as Google Maps) in Split Screen.\n\nPaiVate never tracks your location in the background, never stores or shares location data on external servers, and automatically disables geolocation in Private Mode.',
  locationDisclosureAgree: 'Agree & Continue',
  locationDisclosureDecline: 'Not Now',
  splitPickerTitle: 'Choose Split Screen Apps',
  splitPane1: 'Screen 1',
  splitPane2: 'Screen 2',
  chooseSplitApp: 'Switch Screen 1 / Screen 2 App',
  splitPickerCustomPlaceholder: 'Enter a website or search for this screen...',
  splitPickerBookmarks: 'Your Bookmarks',
  goBack: 'Go Back',
  vipSection: 'PaiVate VIP Membership',
  vipBadge: 'VIP',
  vipTitle: 'Upgrade to PaiVate VIP',
  vipSubtitle: 'Unlimited 24/7 browsing on your phone and car display',
  vipStatusFree: 'Free Plan (1 hr/day limit)',
  vipStatusActive: 'PaiVate VIP Active',
  vipStatusLifetime: 'PaiVate VIP Lifetime',
  vipRenewsUntil: 'Active until',
  vipUpgradeButton: 'Upgrade to VIP',
  vipManageSubscription: 'Manage Subscription',
  vipRestorePurchases: 'Restore Purchases',
  vipRestoreSuccess: 'Your PaiVate VIP membership has been restored.',
  vipRestoreEmpty: 'No active VIP purchase was found for this account.',
  vipPurchaseSuccessTitle: 'PaiVate VIP Unlocked!',
  vipPurchaseSuccessSandbox: 'Sandbox preview VIP is now active with unlimited usage.',
  vipPurchaseSuccessStore: 'Thank you for upgrading! Your PaiVate VIP access is active.',
  vipNotReadyMessage: 'Google Play Billing is coming soon.',
  vipPlanWeekly: 'Weekly',
  vipPlanMonthly: 'Monthly',
  vipPlanYearly: 'Yearly',
  vipPlanLifetime: 'Lifetime',
  vipPerWeek: '/ week',
  vipPerMonth: '/ month',
  vipPerYear: '/ year',
  vipOneTimePayment: 'One-time',
  vipBadgeBestValue: 'Best Value · Save 87%',
  vipBadgeOneTime: 'Pay Once Forever',
  vipSave87: 'Only ~฿25/month',
  vipBenefitUnlimited: 'Unlimited 24/7 daily usage (removes 1 hr/day cap)',
  vipBenefitSplit: 'Flexible 2-screen Split View for Screen 1 & Screen 2',
  vipBenefitCarMode: 'Full Car Screen Mode (AION V / widescreen UI)',
  vipBenefitCrossDevice: 'Automatic payment & renewal verification (up to 3 devices)',
  vipSubscribeCta: 'Unlock VIP Now',
  vipLegalNotice: 'Weekly, monthly, and yearly plans renew automatically via Google Play / App Store and can be cancelled anytime in your account settings. Lifetime is a single one-time payment.',
  privacyPolicy: 'Privacy Policy',
  termsOfService: 'Terms of Service',
  dailyQuotaLabel: 'Free daily allowance',
  dailyQuotaRemaining: 'Left',
  dailyQuotaFiveMinWarning: '5 min left in today\'s free quota · Tap for VIP',
  dailyQuotaReachedTitle: 'Today\'s 1-hour free limit reached',
  dailyQuotaReachedDesc: 'Upgrade to PaiVate VIP to continue immediately without limits, or wait for the free reset at midnight.',
  dailyQuotaResetCountdown: 'Free quota resets in',
  dailyQuotaClockWarning: 'Device clock change detected. Connect to the internet to verify current time.',
  vipOpenSettings: 'Settings',
  vipSandboxTitle: 'VIP & 1-Hour Quota Preview (Sandbox)',
  vipSandboxDesc: 'Test the Paywall and 1-hour timer before enabling Google Play Billing (hidden in production).',
  vipSandboxEnforceToggle: 'Enforce 1-hour/day free limit',
  vipSandboxSim5Min: 'Simulate 5m left',
  vipSandboxSimExpired: 'Simulate 1h reached',
  vipSandboxResetFree: 'Reset Free (60m)',
  blockedCount: 'Blocked',
  versionLabel: 'Version',
  appLockedTitle: 'PaiVate is Locked',
  appLockedSubtitle: 'Authenticate to continue browsing',
  unlockWithBiometrics: 'Unlock with Face ID / Passcode',
  authPrompt: 'Authenticate to unlock PaiVate',
  pageLoadErrorTitle: 'Unable to Load Page',
  pageLoadErrorDesc: 'Please check your internet connection or website address.',
  retry: 'Try Again',
  openExternalAppTitle: 'Open External App?',
  openExternalAppMessage: 'This page wants to open an external link:',
  downloadFileTitle: 'Download File',
  downloadFileMessage: 'Open this file link in the system browser?',
  openInSafari: 'Open Externally',
  noOpenTabs: 'No open tabs',
  gacSplitBannerTitle: 'Open GAC App Side-by-Side',
  gacSplitBannerDesc: 'Launch the official GAC / AION app next to PaiVate in Android 2-screen mode to view live battery & tire pressure.',
  gacSplitActionBtn: 'Split 2-Screen',
  gacSplitNotInstalledTitle: 'GAC / AION App Not Installed',
  gacSplitNotInstalledDesc: 'Install the official GAC or AION app from Google Play first to open it side-by-side for live battery and tire pressure.',
  gacSplitDownloadGac: 'Get GAC App',
  gacSplitDownloadAion: 'Get AION App',
  gacSplitIosTitle: 'Open GAC / AION App',
  gacSplitIosDesc: 'iPhone does not support cross-app split screen. Open GAC / AION on the App Store instead?',
  navSplitBannerTitle: 'Google Maps App Side by Side',
  navSplitBannerDesc: 'Use the real maps app next to PaiVate — with voice guidance (Google Maps or Waze)',
  navSplitNotInstalledTitle: 'No Navigation App Found',
  navSplitNotInstalledDesc: 'Google Maps or Waze is not installed on this device. Get it from Google Play.',
  navSplitDownloadMaps: 'Get Google Maps',
  navSplitDownloadWaze: 'Get Waze',
};

const zh: TranslationStrings = {
  appName: 'PaiVate',
  searchOrEnterUrl: '搜索或输入网址',
  newTab: '新标签页',
  privateTab: '无痕标签页',
  normalTabs: '普通标签',
  privateTabs: '无痕',
  quickBurn: '一键销毁',
  quickBurnConfirmTitle: '销毁所有隐私数据？',
  quickBurnConfirmMessage:
    '所有无痕标签页、缓存和临时 Cookie 将被立即清除。',
  quickBurnDone: '已清除所有隐私数据',
  cancel: '取消',
  confirm: '确认',
  delete: '删除',
  save: '保存',
  add: '添加',
  edit: '编辑',
  done: '完成',
  close: '关闭',
  open: '打开',
  speedDialTitle: '分类应用导航',
  addShortcut: '添加快捷方式',
  editShortcut: '编辑快捷方式',
  shortcutTitle: '网站名称',
  shortcutUrl: '网址 (例如 wikipedia.org)',
  shortcutCategory: '分类',
  categoryAll: '全部',
  categoryMaps: '地图与出行',
  categoryVideo: '音乐与视频',
  categoryStreaming: '影视剧集',
  categorySocial: '社交与搜索',
  categoryOther: '其他',
  emptyCategoryShortcuts: '此分类暂无应用，点击 + 添加快捷方式。',
  privateModeBannerTitle: '无痕隐私浏览',
  privateModeBannerDesc:
    '此标签页不会保存浏览记录、缓存或 Cookie。',
  menu: '菜单',
  toolbarSplit: '分屏',
  toolbarTabs: '标签',
  toolbarApps: '应用',
  quickBookmark: '书签',
  quickBookmarked: '已收藏',
  quickDesktop: '桌面版',
  quickMobile: '移动版',
  quickFind: '查找',
  bookmarks: '书签',
  history: '历史记录',
  settings: '设置',
  addBookmark: '加入书签',
  removeBookmark: '移除书签',
  desktopSite: '切换桌面版网站',
  mobileSite: '切换移动版网站',
  reload: '刷新',
  share: '分享',
  findInPage: '页内查找',
  findInPagePlaceholder: '输入要查找的内容...',
  findNext: '下一个匹配项',
  findPrevious: '上一个匹配项',
  siteInfoTitle: '网站与安全信息',
  connectionSecure: '连接安全 (HTTPS)',
  connectionSecureDesc: '您的设备与此网站之间的通信已加密。',
  connectionNotSecure: '连接不安全 (HTTP)',
  connectionNotSecureDesc: '此网站未加密连接，请避免输入敏感密码。',
  enabledLabel: '已开启',
  disabledLabel: '已关闭',
  allBookmarks: '全部',
  folders: '文件夹',
  newFolder: '新建文件夹',
  folderName: '文件夹名称',
  bookmarkTitle: '书签标题',
  bookmarkUrl: '网址 URL',
  noFolder: '无文件夹',
  emptyBookmarks: '此分类暂无书签',
  searchHistory: '搜索浏览记录...',
  clearAllHistory: '清除全部历史记录',
  clearHistoryConfirmTitle: '清除全部历史记录？',
  clearHistoryConfirmMessage: '所有浏览历史记录将被永久删除。',
  emptyHistory: '暂无浏览历史记录',
  generalSection: '通用',
  privacySection: '隐私与安全',
  appearanceSection: '外观',
  mediaSection: '媒体与 CarPlay',
  searchEngine: '搜索引擎',
  language: '语言 (Language)',
  theme: '主题',
  themeSystem: '跟随系统',
  themeLight: '浅色',
  themeDark: '深色',
  adBlocker: '广告与追踪拦截',
  adBlockerDesc: '拦截广告域名并隐藏页面横幅广告',
  appLock: '面容 ID / 密码锁',
  appLockDesc: '每次打开应用时要求身份验证',
  appLockUnavailable: '当前设备不支持生物识别或密码验证',
  privacyBlur: '后台切换模糊保护',
  privacyBlurDesc: '切换应用时自动模糊屏幕隐藏内容',
  backgroundAudio: '后台音频与隔空播放 (AirPlay)',
  backgroundAudioDesc: '锁屏后继续播放网页音频，并支持 AirPlay / CarPlay',
  carMode: '车机大屏模式 (横屏 / 大按钮)',
  carModeDesc: '放大按钮和控制栏以适配车载大屏 (宽屏横屏时自动开启)',
  splitView: '分屏模式 (自由双开网页应用)',
  exitSplitView: '退出分屏模式',
  swapSplitSides: '互换左右/上下屏',
  splitDividerLabel: '拖动调整分屏比例',
  splitFeatureTitle: '分屏模式',
  splitFeatureDesc: '同屏运行两个网页应用，屏幕 1 与屏幕 2 可自由切换任意网站。',
  splitFeatureStart: '立即开启',
  splitFeatureActive: '分屏已开启 · 点击关闭',
  proBadge: 'PRO',
  premiumRequiredTitle: 'PaiVate Pro 专属功能',
  premiumRequiredDesc: '订阅 PaiVate Pro 即可解锁分屏模式。',
  mapsNavAppOnlyTitle: '语音导航仅限 Google Maps 应用内使用',
  mapsNavAppOnlyDesc: '分屏模式中仍可正常查看路线与当前蓝点定位；如需语音播报导航，请打开 Google Maps 应用——在 Android 上会在 PaiVate 旁打开并沿用同一路线，可继续观看 YouTube。',
  stayInSplitScreen: '继续留在分屏',
  openGoogleMapsApp: '打开 Google Maps 应用',
  locationDisclosureTitle: '分屏地图位置权限说明',
  locationDisclosureBody:
    'PaiVate 仅在前台使用期间请求位置权限，用于在分屏模式下的网页地图（如 Google Maps）中显示您的当前位置和路线。\n\nPaiVate 不会在后台追踪位置，不会将位置数据存储或上传至外部服务器，且在无痕模式下会自动禁用定位。',
  locationDisclosureAgree: '同意并继续',
  locationDisclosureDecline: '暂不允许',
  splitPickerTitle: '选择分屏应用',
  splitPane1: '屏幕 1',
  splitPane2: '屏幕 2',
  chooseSplitApp: '切换屏幕 1 / 屏幕 2 应用',
  splitPickerCustomPlaceholder: '输入此屏幕要打开的网址或关键词...',
  splitPickerBookmarks: '我的书签',
  goBack: '返回',
  vipSection: 'PaiVate VIP 会员',
  vipBadge: 'VIP',
  vipTitle: '升级为 PaiVate VIP',
  vipSubtitle: '手机与车机大屏 24 小时不限时畅享全部功能',
  vipStatusFree: '免费版 (每日限时 1 小时)',
  vipStatusActive: 'PaiVate VIP 生效中',
  vipStatusLifetime: 'PaiVate VIP 终身会员',
  vipRenewsUntil: '有效期至',
  vipUpgradeButton: '开通 VIP',
  vipManageSubscription: '管理订阅',
  vipRestorePurchases: '恢复购买',
  vipRestoreSuccess: '已成功恢复您的 PaiVate VIP 会员权益。',
  vipRestoreEmpty: '当前账号未找到生效中的 VIP 购买记录。',
  vipPurchaseSuccessTitle: 'PaiVate VIP 解锁成功！',
  vipPurchaseSuccessSandbox: '已开启测试体验 VIP (Sandbox)，可不限时使用。',
  vipPurchaseSuccessStore: '感谢您的支持！您的 PaiVate VIP 权益已立即生效。',
  vipNotReadyMessage: 'Google Play 自动支付即将上线，敬请期待。',
  vipPlanWeekly: '周卡',
  vipPlanMonthly: '月卡',
  vipPlanYearly: '年卡',
  vipPlanLifetime: '终身卡',
  vipPerWeek: '/ 周',
  vipPerMonth: '/ 月',
  vipPerYear: '/ 年',
  vipOneTimePayment: '一次性买断',
  vipBadgeBestValue: '超值推荐 · 省 87%',
  vipBadgeOneTime: '买断永久使用',
  vipSave87: '折合每月约 ฿25',
  vipBenefitUnlimited: '每日 24 小时不限时使用 (解除每日 1 小时限制)',
  vipBenefitSplit: '分屏模式自由切换屏幕 1 与屏幕 2 任意网页应用',
  vipBenefitCarMode: '完整车机大屏模式 (适配 AION V / 车载宽屏)',
  vipBenefitCrossDevice: '自动校验支付与续费状态 (支持最多 3 台设备)',
  vipSubscribeCta: '立即开通 VIP',
  vipLegalNotice: '周卡、月卡和年卡将通过 Google Play / App Store 自动续费，可随时在商店账户设置中取消；终身卡为一次性买断，无自动续费。',
  privacyPolicy: '隐私政策',
  termsOfService: '服务条款',
  dailyQuotaLabel: '今日免费使用额度',
  dailyQuotaRemaining: '剩余',
  dailyQuotaFiveMinWarning: '今日免费时长仅剩 5 分钟 · 点击开通 VIP',
  dailyQuotaReachedTitle: '今日 1 小时免费额度已用完',
  dailyQuotaReachedDesc: '升级 PaiVate VIP 立即解锁不限时使用，或等待午夜 00:00 自动重置免费时长。',
  dailyQuotaResetCountdown: '距离下次免费重置还有',
  dailyQuotaClockWarning: '检测到设备时间异常，请连接网络以校验准确时间。',
  vipOpenSettings: '设置',
  vipSandboxTitle: 'VIP 与 1 小时限额预览模式 (Sandbox)',
  vipSandboxDesc: '用于接入 Google Play 支付前测试弹窗与计时器 (正式上线后自动隐藏)。',
  vipSandboxEnforceToggle: '开启每日 1 小时免费时长限制',
  vipSandboxSim5Min: '模拟剩余 5 分钟',
  vipSandboxSimExpired: '模拟用满 1 小时',
  vipSandboxResetFree: '重置免费额度 (60分钟)',
  blockedCount: '已拦截',
  versionLabel: '版本',
  appLockedTitle: 'PaiVate 已锁定',
  appLockedSubtitle: '请验证身份以继续浏览',
  unlockWithBiometrics: '使用面容 ID / 密码解锁',
  authPrompt: '验证身份以解锁 PaiVate',
  pageLoadErrorTitle: '无法打开此页面',
  pageLoadErrorDesc: '请检查网络连接或确认网址是否正确。',
  retry: '重试',
  openExternalAppTitle: '打开外部应用？',
  openExternalAppMessage: '此网页请求打开外部链接：',
  downloadFileTitle: '下载文件',
  downloadFileMessage: '是否使用系统浏览器打开此文件链接？',
  openInSafari: '外部打开',
  noOpenTabs: '暂无已打开的标签页',
  gacSplitBannerTitle: '双屏同开 GAC 埃安应用',
  gacSplitBannerDesc: '使用安卓分屏模式在 PaiVate 旁并排打开 GAC / AION 官方应用，实时查看电量与胎压。',
  gacSplitActionBtn: '双屏打开',
  gacSplitNotInstalledTitle: '尚未安装 GAC / AION 应用',
  gacSplitNotInstalledDesc: '请先从 Google Play 安装 GAC 或 AION 官方应用，即可开启双屏查看电量与胎压。',
  gacSplitDownloadGac: '下载 GAC 应用',
  gacSplitDownloadAion: '下载 AION 应用',
  gacSplitIosTitle: '打开 GAC / AION 应用',
  gacSplitIosDesc: 'iPhone 不支持跨应用分屏，是否前往 App Store 查看 GAC / AION 应用？',
  navSplitBannerTitle: '分屏 Google 地图应用',
  navSplitBannerDesc: '在 PaiVate 旁使用真正的地图应用 — 支持语音导航（Google 地图或 Waze）',
  navSplitNotInstalledTitle: '未找到导航应用',
  navSplitNotInstalledDesc: '此设备尚未安装 Google 地图或 Waze，可前往 Google Play 下载。',
  navSplitDownloadMaps: '下载 Google 地图',
  navSplitDownloadWaze: '下载 Waze',
};

export function getTranslations(lang: AppLanguage): TranslationStrings {
  if (lang === 'en') return en;
  if (lang === 'zh') return zh;
  return th;
}
