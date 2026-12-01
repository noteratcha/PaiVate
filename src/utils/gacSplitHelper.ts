/**
 * GAC / AION Multi-Window (2-Screen) Native App Launcher Helpers
 *
 * Self-contained pure module (zero React Native imports) so Node 24 native unit
 * tests can verify URL matching and Android package constants directly.
 */

export const GAC_SPLIT_SHORTCUT_URL = 'paivate://launch-gac-split';

/**
 * Official GAC & AION Android package identifiers (checked in priority order):
 * 1. `com.gacmotor.trumpchi.intl` — Official "GAC / My GAC" international app
 * 2. `com.aionauto.www` — Official "AION" Thailand app
 * 3. `br.com.gac.passenger.drivermachine` — Regional GAC companion package
 */
export const GAC_ANDROID_PACKAGES: readonly string[] = [
  'com.gacmotor.trumpchi.intl',
  'com.aionauto.www',
  'br.com.gac.passenger.drivermachine',
];

export const GAC_PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.gacmotor.trumpchi.intl';

export const AION_PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.aionauto.www';

export const GAC_IOS_APP_STORE_URL =
  'https://apps.apple.com/th/search?term=GAC%20AION';

export function isGacSplitShortcutUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim().toLowerCase();
  return (
    trimmed === GAC_SPLIT_SHORTCUT_URL ||
    trimmed === 'paivate://gac' ||
    trimmed === 'paivate://aion'
  );
}
