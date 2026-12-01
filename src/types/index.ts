export type SearchEngine = 'google' | 'duckduckgo';

export type AppLanguage = 'th' | 'en' | 'zh';

export type ThemeMode = 'system' | 'light' | 'dark';

export type TabMode = 'normal' | 'private';

export type AppCategory =
  | 'maps'
  | 'video'
  | 'streaming'
  | 'social'
  | 'other';

export type AppCategoryFilter = 'all' | AppCategory;

export interface Tab {
  id: string;
  title: string;
  url: string;
  isPrivate: boolean;
  isDesktopMode: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  isLoading: boolean;
  progress: number;
  faviconUrl?: string;
  createdAt: number;
  updatedAt: number;
}

export interface BookmarkFolder {
  id: string;
  name: string;
  createdAt: number;
}

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  folderId: string | null;
  faviconUrl?: string;
  createdAt: number;
}

export interface SpeedDialItem {
  id: string;
  title: string;
  url: string;
  category?: AppCategory;
  faviconUrl?: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  url: string;
  visitedAt: number;
  faviconUrl?: string;
}

export interface AppSettings {
  language: AppLanguage;
  theme: ThemeMode;
  searchEngine: SearchEngine;
  adBlockerEnabled: boolean;
  appLockEnabled: boolean;
  privacyBlurEnabled: boolean;
  backgroundAudioEnabled: boolean;
  carModeEnabled: boolean;
  splitViewEnabled: boolean;
  splitSwapped: boolean;
  /** Fraction (0.25–0.75) of the split area given to the primary pane. */
  splitRatio: number;
  /** URL loaded in Split Screen Pane 1 (persisted for Normal mode). */
  splitPrimaryUrl: string;
}

export interface ThemePalette {
  isDark: boolean;
  isPrivate: boolean;
  background: string;
  surface: string;
  surfaceSecondary: string;
  accent: string;
  accentSoft: string;
  text: string;
  textSecondary: string;
  border: string;
  danger: string;
  dangerSoft: string;
  statusBarStyle: 'light' | 'dark';
}
