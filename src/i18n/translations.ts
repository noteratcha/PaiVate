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
  addShortcut: string;
  editShortcut: string;
  shortcutTitle: string;
  shortcutUrl: string;
  done: string;
  close: string;
  open: string;
  // Speed Dial & Categorized Apps
  privateModeBannerTitle: string;
  privateModeBannerDesc: string;
  // Menu
  menu: string;
  toolbarHome: string;
  toolbarTabs: string;
  bookmarks: string;
  history: string;
  settings: string;
  addBookmark: string;
  removeBookmark: string;
  desktopSite: string;
  mobileSite: string;
  reload: string;
  stopLoading: string;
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
  keepScreenAwake: string;
  keepScreenAwakeDesc: string;
  mapsNavAppOnlyTitle: string;
  mapsNavAppOnlyDesc: string;
  stayOnMapsWeb: string;
  openGoogleMapsApp: string;
  goBack: string;
  // VIP Billing & Daily 1-Hour Quota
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
  ownerStatus: string;
  ownerKeyLabel: string;
  ownerKeyUnlock: string;
  ownerKeyWrong: string;
  ownerKeyUnavailable: string;
  today: string;
  yesterday: string;
  ownerKeyRemove: string;
  vipPurchaseSuccessTitle: string;
  vipPurchaseFailed: string;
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
  vipBenefitStreaming: string;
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
  chromeNotInstalledTitle: string;
  chromeNotInstalledDesc: string;
  // Car Landscape Unified Top Bar & 2-Zone Home
  speedDialMediaTitle: string;
  carFullscreenEnter: string;
  carFullscreenExit: string;
  carGoBack: string;
  carVideoMode: string;
  pageTextZoom: string;
  pageTextZoomButton: string;
  nowPlayingLabel: string;
  nowPlayingPaused: string;
  nowPlayingOpenTab: string;
  navigate: string;
  navDisclosure: string;
  navContinue: string;
  navTermsTitle: string;
  navSearchPlaceholder: string;
  navPickHint: string;
  navPickedPoint: string;
  navStart: string;
  navStarting: string;
  navStop: string;
  navVoiceOn: string;
  navVoiceOff: string;
  navArrived: string;
  navPlaceNotFound: string;
  navNoRoute: string;
  navNoLocation: string;
  navNoNetwork: string;
  navLocationDenied: string;
  navSlow: string;
  navKeyRejected: string;
  navFailed: string;
  castToTv: string;
  castConnecting: string;
  castPlay: string;
  castPause: string;
  castBack10: string;
  castForward10: string;
  castStop: string;
  castNoVideo: string;
  castEmbedded: string;
  castProtected: string;
  castUnsupported: string;
  castYouTube: string;
  castLoadFailed: string;
  castConnectFailed: string;
  castUnavailable: string;
  mediaPlay: string;
  mediaPause: string;
  mediaNext: string;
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
  addShortcut: 'เพิ่มทางลัด',
  editShortcut: 'แก้ไขทางลัด',
  shortcutTitle: 'ชื่อเว็บไซต์',
  shortcutUrl: 'URL (เช่น wikipedia.org)',
  done: 'เสร็จสิ้น',
  close: 'ปิด',
  open: 'เปิด',
  privateModeBannerTitle: 'โหมดท่องเว็บส่วนตัว',
  privateModeBannerDesc:
    'ไม่บันทึกประวัติการเข้าชม แคช หรือคุกกี้ของแท็บนี้',
  menu: 'เมนู',
  toolbarHome: 'หน้าแรก',
  toolbarTabs: 'แท็บ',
  bookmarks: 'บุ๊กมาร์ก',
  history: 'ประวัติการเข้าชม',
  settings: 'ตั้งค่า',
  addBookmark: 'เพิ่มในบุ๊กมาร์ก',
  removeBookmark: 'ลบออกจากบุ๊กมาร์ก',
  desktopSite: 'เว็บแบบเดสก์ท็อป',
  mobileSite: 'ขอเว็บไซต์มือถือ',
  reload: 'โหลดซ้ำ',
  stopLoading: 'หยุดโหลด',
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
  keepScreenAwake: 'ป้องกันหน้าจอดับขณะดูเว็บ',
  keepScreenAwakeDesc: 'เปิดหน้าจอค้างไว้ขณะเปิดหน้าเว็บหรือดูวิดีโอบนมือถือและจอรถ',
  mapsNavAppOnlyTitle: 'นำทางพร้อมเสียงมีเฉพาะในแอป Google Maps',
  mapsNavAppOnlyDesc: 'แผนที่ในหน้าเว็บนี้ใช้ค้นหาสถานที่และดูเส้นทางได้ แต่ไม่แสดงตำแหน่งของคุณ หากต้องการเสียงบอกทาง ให้เปิดแอป Google Maps',
  stayOnMapsWeb: 'ใช้หน้าเว็บต่อ',
  openGoogleMapsApp: 'เปิดแอป Google Maps',
  goBack: 'ย้อนกลับ',
  vipBadge: 'VIP',
  vipTitle: 'อัปเกรดเป็น PaiVate VIP',
  vipSubtitle: 'ดูได้เต็มที่ ไม่จำกัดเวลา',
  vipStatusFree: 'แพ็กเกจฟรี (จำกัดวันละ 1 ชม.)',
  vipStatusActive: 'สมาชิก PaiVate VIP ใช้งานอยู่',
  vipStatusLifetime: 'PaiVate VIP ตลอดชีพ',
  vipRenewsUntil: 'ใช้งานได้ถึง',
  vipUpgradeButton: 'สมัคร VIP',
  vipManageSubscription: 'จัดการการสมัครสมาชิก',
  vipRestorePurchases: 'กู้คืนการซื้อ',
  vipRestoreSuccess: 'กู้คืนสิทธิ์ PaiVate VIP เรียบร้อยแล้ว',
  vipRestoreEmpty: 'ไม่พบประวัติการสมัคร VIP ที่ยังใช้งานอยู่ในบัญชีนี้',
  ownerStatus: 'โหมดเจ้าของ · ใช้ได้ไม่จำกัด',
  ownerKeyLabel: 'คีย์เจ้าของ',
  ownerKeyUnlock: 'ปลดล็อก',
  ownerKeyWrong: 'คีย์ไม่ถูกต้อง ตรวจตัวอักษรแล้วลองอีกครั้ง',
  ownerKeyRemove: 'เอาคีย์ออก',
  ownerKeyUnavailable: 'ตรวจคีย์ไม่ได้ตอนนี้ เช็กอินเทอร์เน็ตแล้วลองใหม่',
  today: 'วันนี้',
  yesterday: 'เมื่อวาน',
  vipPurchaseSuccessTitle: 'ปลดล็อก PaiVate VIP สำเร็จ!',
  vipPurchaseFailed: 'ทำรายการไม่สำเร็จ กรุณาตรวจการเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่อีกครั้ง',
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
  vipBadgeBestValue: 'คุ้มค่า',
  vipBadgeOneTime: 'จ่ายครั้งเดียวจบ',
  vipSave87: 'จ่ายครั้งเดียวคุ้มกว่า',
  vipBenefitUnlimited: 'ใช้ได้ไม่จำกัดเวลา (ฟรีวันละ 1 ชม.)',
  vipBenefitStreaming: 'ดูวิดีโอยาวต่อเนื่อง ไม่ถูกตัดกลางเรื่อง',
  vipBenefitCrossDevice: 'ใช้ได้ทีละ 1 เครื่อง · ย้ายไปเครื่องใหม่ได้',
  vipSubscribeCta: 'สมัคร VIP ตอนนี้',
  vipLegalNotice: 'VIP รายเดือน $3/เดือน ต่ออายุอัตโนมัติทุกเดือนผ่าน Google Play / App Store ยกเลิกได้ทุกเมื่อในการตั้งค่าบัญชี · VIP ตลอดชีพ $10 ชำระครั้งเดียว ไม่มีการต่ออายุ',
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
  chromeNotInstalledTitle: 'ไม่พบแอป Chrome',
  chromeNotInstalledDesc: 'ยังไม่ได้ติดตั้ง Chrome ในเครื่องนี้ เปิดหน้าดาวน์โหลดไหม?',
  speedDialMediaTitle: 'วิดีโอและเพลง',
  carFullscreenEnter: 'เต็มจอ',
  carFullscreenExit: 'ออกจากเต็มจอ',
  carGoBack: 'ย้อนกลับ',
  carVideoMode: 'โหมดวิดีโอ',
  pageTextZoom: 'ขนาดตัวอักษร',
  pageTextZoomButton: 'กก',
  nowPlayingLabel: 'กำลังเล่น',
  nowPlayingPaused: 'หยุดชั่วคราว',
  nowPlayingOpenTab: 'เปิดแท็บที่กำลังเล่น',
  navigate: 'นำทาง',
  navDisclosure: 'PaiVate จะใช้ตำแหน่งของคุณเพื่อคำนวณเส้นทางและบอกทางด้วยเสียง ตำแหน่งจะถูกส่งให้ Google Maps ขณะเปิดหน้านี้หรือกำลังนำทางเท่านั้น และ PaiVate ไม่เก็บตำแหน่งของคุณ',
  navContinue: 'ดำเนินการต่อ',
  navTermsTitle: 'ข้อกำหนดการนำทาง',
  navSearchPlaceholder: 'ค้นหาสถานที่หรือพิกัด',
  navPickHint: 'ค้นหา หรือแตะแผนที่เพื่อเลือกปลายทาง',
  navPickedPoint: 'จุดที่เลือกบนแผนที่',
  navStart: 'เริ่ม',
  navStarting: 'กำลังหาเส้นทาง…',
  navStop: 'หยุด',
  navVoiceOn: 'เปิดเสียงนำทาง',
  navVoiceOff: 'ปิดเสียงนำทาง',
  navArrived: 'ถึงปลายทางแล้ว',
  navPlaceNotFound: 'ไม่พบสถานที่นี้ ลองพิมพ์ชื่อให้ละเอียดขึ้นหรือแตะบนแผนที่',
  navNoRoute: 'ไม่พบเส้นทางไปยังที่นี่',
  navNoLocation: 'ยังไม่พบตำแหน่งของคุณ เปิดตำแหน่งในเครื่องแล้วลองอีกครั้ง',
  navNoNetwork: 'เชื่อมต่อ Google Maps ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง',
  navLocationDenied: 'ต้องอนุญาตให้ใช้ตำแหน่งจึงจะนำทางได้',
  navSlow: 'Google Maps ยังไม่ตอบ กลับไปแล้วลองอีกครั้ง ถ้ายังไม่ได้ ให้ตรวจอินเทอร์เน็ตและคีย์ Google Maps',
  navKeyRejected: 'Google Maps ไม่รับคีย์ของแอปนี้ หรือใช้ครบโควต้าแล้ว',
  navFailed: 'เริ่มการนำทางไม่ได้ ลองอีกครั้ง',
  castToTv: 'ส่งวิดีโอขึ้นทีวี',
  castConnecting: 'กำลังเชื่อมต่อทีวี…',
  castPlay: 'เล่นบนทีวี',
  castPause: 'หยุดบนทีวีชั่วคราว',
  castBack10: 'ถอยหลัง 10 วินาที',
  castForward10: 'ไปข้างหน้า 10 วินาที',
  castStop: 'หยุดส่งขึ้นทีวี',
  castNoVideo: 'ไม่พบวิดีโอในหน้านี้ ลองกดเล่นวิดีโอก่อน แล้วส่งขึ้นทีวีอีกครั้ง',
  castEmbedded: 'วิดีโอนี้ฝังมาจากเว็บอื่น จึงส่งจากหน้านี้ไม่ได้ ลองเปิดเว็บต้นทางของวิดีโอโดยตรง',
  castProtected: 'วิดีโอนี้มีการป้องกันลิขสิทธิ์ จึงส่งขึ้นทีวีไม่ได้ ใช้แอปของผู้ให้บริการบนทีวีแทน',
  castUnsupported: 'เว็บนี้ไม่มีที่อยู่วิดีโอที่ทีวีเปิดเองได้ จึงส่งขึ้นทีวีไม่ได้',
  castYouTube: 'YouTube ส่งขึ้นทีวีได้จากแอป YouTube เปิดวิดีโอนี้ในแอป YouTube ไหม',
  castLoadFailed: 'ทีวีเปิดวิดีโอนี้ไม่ได้ เว็บอาจอนุญาตให้ดูเฉพาะในเบราว์เซอร์',
  castConnectFailed: 'เชื่อมต่อทีวีไม่ได้ ตรวจว่ามือถือกับทีวีใช้ Wi-Fi เดียวกัน',
  castUnavailable: 'เครื่องนี้ใช้การส่งขึ้นทีวีไม่ได้ เพราะไม่มีบริการ Google Play',
  mediaPlay: 'เล่น',
  mediaPause: 'หยุดชั่วคราว',
  mediaNext: 'ถัดไป',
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
  addShortcut: 'Add Shortcut',
  editShortcut: 'Edit Shortcut',
  shortcutTitle: 'Site Name',
  shortcutUrl: 'URL (e.g. wikipedia.org)',
  done: 'Done',
  close: 'Close',
  open: 'Open',
  privateModeBannerTitle: 'Private Browsing',
  privateModeBannerDesc:
    'History, cache, and cookies are never saved for this tab.',
  menu: 'Menu',
  toolbarHome: 'Home',
  toolbarTabs: 'Tabs',
  bookmarks: 'Bookmarks',
  history: 'History',
  settings: 'Settings',
  addBookmark: 'Add Bookmark',
  removeBookmark: 'Remove Bookmark',
  desktopSite: 'Desktop site',
  mobileSite: 'Request Mobile Site',
  reload: 'Reload',
  stopLoading: 'Stop loading',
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
  keepScreenAwake: 'Keep Screen Awake',
  keepScreenAwakeDesc: 'Prevent the display from sleeping while watching videos or browsing web pages',
  mapsNavAppOnlyTitle: 'Voice navigation is only in the Google Maps app',
  mapsNavAppOnlyDesc: 'This web map can search places and show routes, but not your location. For turn-by-turn voice guidance, open the Google Maps app.',
  stayOnMapsWeb: 'Stay on this page',
  openGoogleMapsApp: 'Open Google Maps App',
  goBack: 'Go Back',
  vipBadge: 'VIP',
  vipTitle: 'Upgrade to PaiVate VIP',
  vipSubtitle: 'Watch as long as you like',
  vipStatusFree: 'Free Plan (1 hr/day limit)',
  vipStatusActive: 'PaiVate VIP Active',
  vipStatusLifetime: 'PaiVate VIP Lifetime',
  vipRenewsUntil: 'Active until',
  vipUpgradeButton: 'Upgrade to VIP',
  vipManageSubscription: 'Manage Subscription',
  vipRestorePurchases: 'Restore Purchases',
  vipRestoreSuccess: 'Your PaiVate VIP membership has been restored.',
  vipRestoreEmpty: 'No active VIP purchase was found for this account.',
  ownerStatus: 'Owner mode · unlimited use',
  ownerKeyLabel: 'Owner key',
  ownerKeyUnlock: 'Unlock',
  ownerKeyWrong: 'That key is not correct. Check it and try again.',
  ownerKeyRemove: 'Remove key',
  ownerKeyUnavailable: 'Could not check the key. Check your connection and try again.',
  today: 'Today',
  yesterday: 'Yesterday',
  vipPurchaseSuccessTitle: 'PaiVate VIP Unlocked!',
  vipPurchaseFailed: 'Could not complete. Check your internet connection and try again.',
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
  vipBadgeBestValue: 'Best Value',
  vipBadgeOneTime: 'Pay Once Forever',
  vipSave87: 'Best value one-time',
  vipBenefitUnlimited: 'Unlimited time (free: 1 hour a day)',
  vipBenefitStreaming: 'Long videos, never cut off midway',
  vipBenefitCrossDevice: 'One device at a time · move to a new phone anytime',
  vipSubscribeCta: 'Unlock VIP Now',
  vipLegalNotice: 'VIP Monthly ($3/month) renews automatically via Google Play / App Store and can be cancelled anytime in your store account settings. VIP Lifetime ($10) is a single one-time payment with no renewals.',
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
  chromeNotInstalledTitle: 'Chrome not found',
  chromeNotInstalledDesc: 'Chrome is not installed on this device. Open its store page?',
  speedDialMediaTitle: 'Video & Music',
  carFullscreenEnter: 'Fullscreen',
  carFullscreenExit: 'Exit Fullscreen',
  carGoBack: 'Back',
  carVideoMode: 'Video Mode',
  pageTextZoom: 'Text Size',
  pageTextZoomButton: 'Aa',
  nowPlayingLabel: 'Now playing',
  nowPlayingPaused: 'Paused',
  nowPlayingOpenTab: 'Open the playing tab',
  navigate: 'Navigate',
  navDisclosure: 'PaiVate uses your location to find the route and guide you by voice. Your location is sent to Google Maps only while this page is open or you are navigating. PaiVate does not keep it.',
  navContinue: 'Continue',
  navTermsTitle: 'Navigation terms',
  navSearchPlaceholder: 'Search a place or coordinates',
  navPickHint: 'Search, or tap the map to choose a destination',
  navPickedPoint: 'Point on the map',
  navStart: 'Start',
  navStarting: 'Finding route…',
  navStop: 'Stop',
  navVoiceOn: 'Turn voice on',
  navVoiceOff: 'Turn voice off',
  navArrived: 'You have arrived',
  navPlaceNotFound: 'Place not found. Try a more exact name, or tap the map.',
  navNoRoute: 'No route to this place',
  navNoLocation: 'Your location is not available yet. Turn on location and try again.',
  navNoNetwork: 'Cannot reach Google Maps. Check the internet and try again.',
  navLocationDenied: 'Navigation needs permission to use your location.',
  navSlow: 'Google Maps has not answered. Go back and try again. If it still fails, check the internet and the Google Maps key.',
  navKeyRejected: 'Google Maps did not accept this app’s key, or the quota is used up.',
  navFailed: 'Navigation could not start. Try again.',
  castToTv: 'Cast video to TV',
  castConnecting: 'Connecting to TV…',
  castPlay: 'Play on TV',
  castPause: 'Pause on TV',
  castBack10: 'Back 10 seconds',
  castForward10: 'Forward 10 seconds',
  castStop: 'Stop casting',
  castNoVideo: 'No video found on this page. Start the video first, then cast again.',
  castEmbedded: 'This video is embedded from another site, so it cannot be cast from here. Open the original site instead.',
  castProtected: 'This video is copy-protected and cannot be cast. Use the service’s own app on your TV.',
  castUnsupported: 'This site does not offer a video address a TV can open, so it cannot be cast.',
  castYouTube: 'YouTube videos can be cast from the YouTube app. Open this video in the YouTube app?',
  castLoadFailed: 'The TV could not open this video. The site may only allow it in a browser.',
  castConnectFailed: 'Could not connect to the TV. Check that the phone and TV are on the same Wi-Fi.',
  castUnavailable: 'Casting is not available because this device has no Google Play services.',
  mediaPlay: 'Play',
  mediaPause: 'Pause',
  mediaNext: 'Next',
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
  addShortcut: '添加快捷方式',
  editShortcut: '编辑快捷方式',
  shortcutTitle: '网站名称',
  shortcutUrl: '网址 (例如 wikipedia.org)',
  done: '完成',
  close: '关闭',
  open: '打开',
  privateModeBannerTitle: '无痕隐私浏览',
  privateModeBannerDesc:
    '此标签页不会保存浏览记录、缓存或 Cookie。',
  menu: '菜单',
  toolbarHome: '首页',
  toolbarTabs: '标签',
  bookmarks: '书签',
  history: '历史记录',
  settings: '设置',
  addBookmark: '加入书签',
  removeBookmark: '移除书签',
  desktopSite: '切换桌面版网站',
  mobileSite: '切换移动版网站',
  reload: '刷新',
  stopLoading: '停止加载',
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
  keepScreenAwake: '保持屏幕常亮',
  keepScreenAwakeDesc: '浏览网页或观看视频时防止手机与车机自动息屏',
  mapsNavAppOnlyTitle: '语音导航仅限 Google Maps 应用内使用',
  mapsNavAppOnlyDesc: '网页地图可搜索地点和查看路线，但不显示您的位置。如需语音导航，请打开 Google Maps 应用。',
  stayOnMapsWeb: '继续使用网页',
  openGoogleMapsApp: '打开 Google Maps 应用',
  goBack: '返回',
  vipBadge: 'VIP',
  vipTitle: '升级为 PaiVate VIP',
  vipSubtitle: '尽情观看，不限时长',
  vipStatusFree: '免费版 (每日限时 1 小时)',
  vipStatusActive: 'PaiVate VIP 生效中',
  vipStatusLifetime: 'PaiVate VIP 终身会员',
  vipRenewsUntil: '有效期至',
  vipUpgradeButton: '开通 VIP',
  vipManageSubscription: '管理订阅',
  vipRestorePurchases: '恢复购买',
  vipRestoreSuccess: '已成功恢复您的 PaiVate VIP 会员权益。',
  vipRestoreEmpty: '当前账号未找到生效中的 VIP 购买记录。',
  ownerStatus: '所有者模式 · 无限使用',
  ownerKeyLabel: '所有者密钥',
  ownerKeyUnlock: '解锁',
  ownerKeyWrong: '密钥不正确，请检查后重试。',
  ownerKeyRemove: '移除密钥',
  ownerKeyUnavailable: '暂时无法验证密钥，请检查网络后重试。',
  today: '今天',
  yesterday: '昨天',
  vipPurchaseSuccessTitle: 'PaiVate VIP 解锁成功！',
  vipPurchaseFailed: '操作未完成，请检查网络连接后重试。',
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
  vipBadgeBestValue: '超值推荐',
  vipBadgeOneTime: '买断永久使用',
  vipSave87: '一次性买断更划算',
  vipBenefitUnlimited: '不限时使用（免费版每天 1 小时）',
  vipBenefitStreaming: '长视频连续看，不会中途中断',
  vipBenefitCrossDevice: '同一时间仅限 1 台设备 · 可随时转移到新手机',
  vipSubscribeCta: '立即开通 VIP',
  vipLegalNotice: '月卡 VIP（$3/月）通过 Google Play / App Store 自动续费，可随时在商店账户设置中取消；终身 VIP（$10）为一次性付款，无自动续费。',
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
  chromeNotInstalledTitle: '未找到 Chrome',
  chromeNotInstalledDesc: '此设备尚未安装 Chrome，是否打开下载页面？',
  speedDialMediaTitle: '视频与音乐',
  carFullscreenEnter: '全屏',
  carFullscreenExit: '退出全屏',
  carGoBack: '返回',
  carVideoMode: '视频模式',
  pageTextZoom: '字体大小',
  pageTextZoomButton: 'Aa',
  nowPlayingLabel: '正在播放',
  nowPlayingPaused: '已暂停',
  nowPlayingOpenTab: '打开正在播放的标签页',
  navigate: '导航',
  navDisclosure: 'PaiVate 会使用您的位置来计算路线并进行语音导航。仅在打开此页面或导航期间，位置才会发送给 Google 地图。PaiVate 不会保存您的位置。',
  navContinue: '继续',
  navTermsTitle: '导航条款',
  navSearchPlaceholder: '搜索地点或坐标',
  navPickHint: '搜索或点击地图选择目的地',
  navPickedPoint: '地图上的位置',
  navStart: '开始',
  navStarting: '正在规划路线…',
  navStop: '停止',
  navVoiceOn: '打开语音',
  navVoiceOff: '关闭语音',
  navArrived: '已到达目的地',
  navPlaceNotFound: '未找到该地点。请输入更准确的名称，或点击地图。',
  navNoRoute: '找不到前往此处的路线',
  navNoLocation: '尚未获取您的位置。请打开定位后重试。',
  navNoNetwork: '无法连接 Google 地图。请检查网络后重试。',
  navLocationDenied: '导航需要位置权限。',
  navSlow: 'Google 地图没有响应。请返回后重试。如仍不行，请检查网络和 Google 地图密钥。',
  navKeyRejected: 'Google 地图未接受此应用的密钥，或配额已用完。',
  navFailed: '无法开始导航，请重试。',
  castToTv: '投屏到电视',
  castConnecting: '正在连接电视…',
  castPlay: '在电视上播放',
  castPause: '在电视上暂停',
  castBack10: '后退 10 秒',
  castForward10: '前进 10 秒',
  castStop: '停止投屏',
  castNoVideo: '此页面没有找到视频。请先播放视频，然后再投屏。',
  castEmbedded: '此视频来自其他网站的嵌入内容，无法从这里投屏。请直接打开原网站。',
  castProtected: '此视频受版权保护，无法投屏。请使用电视上的官方应用。',
  castUnsupported: '此网站没有提供电视可以打开的视频地址，因此无法投屏。',
  castYouTube: 'YouTube 视频可以通过 YouTube 应用投屏。要在 YouTube 应用中打开此视频吗？',
  castLoadFailed: '电视无法打开此视频。该网站可能只允许在浏览器中观看。',
  castConnectFailed: '无法连接电视。请确认手机和电视使用同一 Wi-Fi。',
  castUnavailable: '此设备没有 Google Play 服务，无法使用投屏。',
  mediaPlay: '播放',
  mediaPause: '暂停',
  mediaNext: '下一首',
};

export function getTranslations(lang: AppLanguage): TranslationStrings {
  if (lang === 'th') return th;
  if (lang === 'zh') return zh;
  return en;
}
