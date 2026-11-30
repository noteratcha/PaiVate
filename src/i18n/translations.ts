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
  // Speed Dial
  speedDialTitle: string;
  addShortcut: string;
  editShortcut: string;
  shortcutTitle: string;
  shortcutUrl: string;
  privateModeBannerTitle: string;
  privateModeBannerDesc: string;
  // Menu
  menu: string;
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
  splitPickerTitle: string;
  splitPane1: string;
  splitPane2: string;
  chooseSplitApp: string;
  splitPickerCustomPlaceholder: string;
  splitPickerBookmarks: string;
  goBack: string;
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
  speedDialTitle: 'ทางลัดเว็บโปรด',
  addShortcut: 'เพิ่มทางลัด',
  editShortcut: 'แก้ไขทางลัด',
  shortcutTitle: 'ชื่อเว็บไซต์',
  shortcutUrl: 'URL (เช่น wikipedia.org)',
  privateModeBannerTitle: 'โหมดท่องเว็บส่วนตัว',
  privateModeBannerDesc:
    'ไม่บันทึกประวัติการเข้าชม แคช หรือคุกกี้ของแท็บนี้',
  menu: 'เมนู',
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
  mapsNavAppOnlyDesc: 'ในโหมด 2 จอยังดูเส้นทางและตำแหน่งปัจจุบัน (จุดสีฟ้า) ได้ปกติ แต่หากต้องการเสียงบอกเลี้ยวสามารถเลือกเปิดแอป Google Maps ได้ทันที',
  stayInSplitScreen: 'อยู่ใน 2 จอต่อ',
  openGoogleMapsApp: 'เปิดแอป Google Maps',
  splitPickerTitle: 'เลือกแอปสำหรับโหมด 2 จอ',
  splitPane1: 'จอ 1',
  splitPane2: 'จอ 2',
  chooseSplitApp: 'เปลี่ยนแอปจอ 1 / จอ 2',
  splitPickerCustomPlaceholder: 'พิมพ์ชื่อเว็บหรือคำค้นหาสำหรับจอนี้...',
  splitPickerBookmarks: 'บุ๊กมาร์กของคุณ',
  goBack: 'ย้อนกลับ',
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
  speedDialTitle: 'Speed Dial',
  addShortcut: 'Add Shortcut',
  editShortcut: 'Edit Shortcut',
  shortcutTitle: 'Site Name',
  shortcutUrl: 'URL (e.g. wikipedia.org)',
  privateModeBannerTitle: 'Private Browsing',
  privateModeBannerDesc:
    'History, cache, and cookies are never saved for this tab.',
  menu: 'Menu',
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
  mapsNavAppOnlyDesc: 'This pane still shows routes and your blue-dot location in Split Screen. If you need turn-by-turn voice guidance, you can open the Google Maps app now.',
  stayInSplitScreen: 'Stay in Split Screen',
  openGoogleMapsApp: 'Open Google Maps App',
  splitPickerTitle: 'Choose Split Screen Apps',
  splitPane1: 'Screen 1',
  splitPane2: 'Screen 2',
  chooseSplitApp: 'Switch Screen 1 / Screen 2 App',
  splitPickerCustomPlaceholder: 'Enter a website or search for this screen...',
  splitPickerBookmarks: 'Your Bookmarks',
  goBack: 'Go Back',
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
};

export function getTranslations(lang: AppLanguage): TranslationStrings {
  return lang === 'en' ? en : th;
}
