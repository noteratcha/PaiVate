import type { ThemeMode, ThemePalette } from '../types';

/**
 * Design C (owner, 2026-12-24): neutral page, one blue accent used only for
 * the current selection, switches and primary buttons. Private mode is the
 * only violet surface in the app, so it cannot be mistaken for normal mode.
 * Text pairs keep at least 4.5:1 contrast.
 */
export const LIGHT_NORMAL_THEME: ThemePalette = {
  isDark: false,
  isPrivate: false,
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceSecondary: '#F0F3F7',
  accent: '#0F6B8F',
  accentSoft: '#D3EAF4',
  onAccent: '#FFFFFF',
  text: '#171C22',
  textSecondary: '#58636F',
  border: '#DFE5EB',
  danger: '#B92B2B',
  dangerSoft: '#FBE4E3',
  warning: '#9A5B00',
  statusBarStyle: 'dark',
};

export const DARK_NORMAL_THEME: ThemePalette = {
  isDark: true,
  isPrivate: false,
  background: '#0F1317',
  surface: '#171D23',
  surfaceSecondary: '#252D35',
  accent: '#7CC7E6',
  accentSoft: '#1D3F4E',
  onAccent: '#06283A',
  text: '#EEF2F5',
  textSecondary: '#A9B4BE',
  border: '#2F3942',
  danger: '#FF9A93',
  dangerSoft: '#4A2523',
  warning: '#F2B95C',
  statusBarStyle: 'light',
};

export const PRIVATE_THEME: ThemePalette = {
  isDark: true,
  isPrivate: true,
  background: '#17132A',
  surface: '#1F1A36',
  surfaceSecondary: '#2C2549',
  accent: '#B7A4FF',
  accentSoft: '#3E3468',
  onAccent: '#1B1340',
  text: '#F3F0FF',
  textSecondary: '#B9B1D9',
  border: '#3F3664',
  danger: '#FF9CA8',
  dangerSoft: '#4F2540',
  warning: '#F2B95C',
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
