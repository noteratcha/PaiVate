import { requireOptionalNativeModule } from 'expo';
import * as Haptics from 'expo-haptics';
import { Alert, Linking, Platform } from 'react-native';
import type { TranslationStrings } from '../i18n/translations';
import {
  AION_PLAY_STORE_URL,
  GAC_ANDROID_PACKAGES,
  GAC_IOS_APP_STORE_URL,
  GAC_PLAY_STORE_URL,
} from '../utils/gacSplitHelper';

interface PaiVateSplitLauncherNative {
  findInstalledPackage(candidates: readonly string[]): string | null;
  isInMultiWindow(): boolean;
  launchAdjacentApp(packageName: string): string;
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
