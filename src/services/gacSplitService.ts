import { requireOptionalNativeModule } from 'expo';
import * as Haptics from 'expo-haptics';
import { Alert, Linking, Platform } from 'react-native';
import type { TranslationStrings } from '../i18n/translations';
import {
  AION_PLAY_STORE_URL,
  GAC_ANDROID_PACKAGES,
  GAC_IOS_APP_STORE_URL,
  GAC_PLAY_STORE_URL,
  GOOGLE_MAPS_PLAY_STORE_URL,
  NAV_APP_ANDROID_PACKAGES,
  WAZE_PLAY_STORE_URL,
} from '../utils/gacSplitHelper';

interface PaiVateSplitLauncherNative {
  findInstalledPackage(candidates: readonly string[]): string | null;
  isInMultiWindow(): boolean;
  launchAdjacentApp(packageName: string): string;
  launchAdjacentUri(uri: string, packageName: string | null): string;
}

const nativeSplitLauncher =
  Platform.OS === 'android'
    ? requireOptionalNativeModule<PaiVateSplitLauncherNative>('PaiVateSplitLauncher')
    : null;

/**
 * Launches the installed official GAC / AION companion app side-by-side with
 * PaiVate using Android Multi-Window (`FLAG_ACTIVITY_LAUNCH_ADJACENT`).
 *
 * - On AION V CarPlay AI Boxes / tablets (Android 12L+) or when Android is
 *   already in Multi-Window, Android places GAC in the adjacent split pane
 *   next to PaiVate automatically so Battery % and 4-Wheel Tire Pressure stay
 *   visible alongside browsing/YouTube/Maps.
 * - If neither `GAC` nor `AION` is installed on the device yet, prompts with
 *   1-tap Google Play / App Store links.
 */
export async function launchGacSplitScreen(t: TranslationStrings): Promise<void> {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

  if (Platform.OS === 'android' && nativeSplitLauncher) {
    try {
      const installedPkg = nativeSplitLauncher.findInstalledPackage(
        GAC_ANDROID_PACKAGES
      );
      if (installedPkg) {
        const result = nativeSplitLauncher.launchAdjacentApp(installedPkg);
        if (result !== 'not_installed') {
          return;
        }
      }
    } catch {
      // Fall through to store prompt if native lookup fails
    }

    Alert.alert(t.gacSplitNotInstalledTitle, t.gacSplitNotInstalledDesc, [
      {
        text: t.gacSplitDownloadGac,
        onPress: () => {
          void Linking.openURL(GAC_PLAY_STORE_URL);
        },
      },
      {
        text: t.gacSplitDownloadAion,
        onPress: () => {
          void Linking.openURL(AION_PLAY_STORE_URL);
        },
      },
      { text: t.cancel, style: 'cancel' },
    ]);
    return;
  }

  if (Platform.OS === 'android') {
    // Fallback when running inside Expo Go without the custom native module
    Alert.alert(t.gacSplitNotInstalledTitle, t.gacSplitNotInstalledDesc, [
      {
        text: t.gacSplitDownloadGac,
        onPress: () => {
          void Linking.openURL(GAC_PLAY_STORE_URL);
        },
      },
      {
        text: t.gacSplitDownloadAion,
        onPress: () => {
          void Linking.openURL(AION_PLAY_STORE_URL);
        },
      },
      { text: t.cancel, style: 'cancel' },
    ]);
    return;
  }

  // iOS: iPhone does not support two-app split screen; offer opening App Store
  Alert.alert(t.gacSplitIosTitle, t.gacSplitIosDesc, [
    {
      text: t.openInSafari,
      onPress: () => {
        void Linking.openURL(GAC_IOS_APP_STORE_URL);
      },
    },
    { text: t.cancel, style: 'cancel' },
  ]);
}

/**
 * Opens the first installed package from `candidates` in the adjacent
 * Multi-Window pane. Returns `true` when Android accepted the launch.
 */
function launchFirstInstalledAdjacent(candidates: readonly string[]): boolean {
  if (!nativeSplitLauncher) return false;
  try {
    const installedPkg = nativeSplitLauncher.findInstalledPackage(candidates);
    if (!installedPkg) return false;
    return nativeSplitLauncher.launchAdjacentApp(installedPkg) !== 'not_installed';
  } catch {
    return false;
  }
}

/**
 * Android only: opens the native Google Maps app (or Waze as fallback)
 * side-by-side with PaiVate, so navigation keeps real voice guidance that the
 * Google Maps web pane cannot provide. When neither app is installed, offers
 * 1-tap Google Play links.
 */
export function launchNavAppSplitScreen(t: TranslationStrings): void {
  if (Platform.OS !== 'android') return;
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

  if (launchFirstInstalledAdjacent(NAV_APP_ANDROID_PACKAGES)) return;

  Alert.alert(t.navSplitNotInstalledTitle, t.navSplitNotInstalledDesc, [
    {
      text: t.navSplitDownloadMaps,
      onPress: () => {
        void Linking.openURL(GOOGLE_MAPS_PLAY_STORE_URL);
      },
    },
    {
      text: t.navSplitDownloadWaze,
      onPress: () => {
        void Linking.openURL(WAZE_PLAY_STORE_URL);
      },
    },
    { text: t.cancel, style: 'cancel' },
  ]);
}

/**
 * Delay between dismissing an Alert (and closing PaiVate's own split) and
 * the adjacent launch. Launching while the AlertDialog still holds window
 * focus makes Android ignore FLAG_ACTIVITY_LAUNCH_ADJACENT and open the app
 * full screen (verified on TCL 60R 5G, BUG-036 round 3).
 */
export const SIDE_BY_SIDE_LAUNCH_DELAY_MS = 400;

/** True when the native side-by-side launcher can be used (Android release builds). */
export function canOpenMapsSideBySide(): boolean {
  return Platform.OS === 'android' && nativeSplitLauncher !== null;
}

/**
 * Android only: opens a Google Maps URL (route / `google.navigation:` /
 * `geo:`) in the native Google Maps app in the adjacent Multi-Window pane,
 * so the user keeps PaiVate (e.g. YouTube) on screen and gets voice
 * guidance. Returns `false` when not possible (iOS, Expo Go, no handler) so
 * the caller can fall back to `Linking.openURL`.
 */
export function openMapsUrlSideBySide(url: string): boolean {
  if (Platform.OS !== 'android' || !nativeSplitLauncher) return false;
  try {
    return (
      nativeSplitLauncher.launchAdjacentUri(url, NAV_APP_ANDROID_PACKAGES[0]) ===
      'launched'
    );
  } catch {
    return false;
  }
}
