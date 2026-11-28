import { ThemeMode, ThemePalette } from '../types';

export const LIGHT_NORMAL_THEME: ThemePalette = {
  isDark: false,
  isPrivate: false,
  // 60% clean neutral background
  background: '#F8FAFC',
  // 30% elevated white/slate surfaces
  surface: '#FFFFFF',
  surfaceSecondary: '#F1F5F9',
  // 10% vibrant green accent
  accent: '#22C55E',
  accentSoft: 'rgba(34, 197, 94, 0.14)',
  text: '#0F172A',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  danger: '#EF4444',
  dangerSoft: 'rgba(239, 68, 68, 0.12)',
  statusBarStyle: 'dark',
};

export const DARK_NORMAL_THEME: ThemePalette = {
  isDark: true,
  isPrivate: false,
  // 60% deep obsidian background
  background: '#09090B',
  // 30% dark zinc surfaces
  surface: '#18181B',
  surfaceSecondary: '#27272A',
  // 10% vibrant green accent
  accent: '#22C55E',
  accentSoft: 'rgba(34, 197, 94, 0.18)',
  text: '#F8FAFC',
  textSecondary: '#A1A1AA',
  border: '#27272A',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.16)',
  statusBarStyle: 'light',
};

export const PRIVATE_THEME: ThemePalette = {
  isDark: true,
  isPrivate: true,
  // 60% deep slate background
  background: '#0F172A',
  // 30% slate-indigo surfaces
  surface: '#1E293B',
  surfaceSecondary: '#312E81',
  // 10% violet accent
  accent: '#8B5CF6',
  accentSoft: 'rgba(139, 92, 246, 0.22)',
  text: '#F8FAFC',
  textSecondary: '#CBD5E1',
  border: '#334155',
  danger: '#FB7185',
  dangerSoft: 'rgba(251, 113, 133, 0.18)',
  statusBarStyle: 'light',
};

export function resolveTheme(
  mode: ThemeMode,
  systemColorScheme: 'light' | 'dark' | null | undefined,
  isPrivate: boolean
): ThemePalette {
  if (isPrivate) {
    return PRIVATE_THEME;
  }
  const effectiveDark =
    mode === 'dark' || (mode === 'system' && systemColorScheme === 'dark');
  return effectiveDark ? DARK_NORMAL_THEME : LIGHT_NORMAL_THEME;
}
