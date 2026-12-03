import { Alert, Linking, Platform } from 'react-native';
import type { TranslationStrings } from '../i18n/translations';

const CHROME_HOME_URL = 'https://www.google.com';
const CHROME_PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.android.chrome';
const CHROME_APP_STORE_URL = 'https://apps.apple.com/app/id535886823';

/**
 * Opens the Chrome app (home-page shortcut, owner request 2026-12-03).
 * `googlechrome://navigate?url=` is handled by Chrome on Android (verified on
 * TCL 60R 5G: `com.android.chrome/...IntentDispatcher`) and `googlechrome://`
 * by Chrome on iOS. If Chrome is missing, offer the store page.
 */
export async function openChromeApp(t: TranslationStrings): Promise<void> {
  const deepLink =
    Platform.OS === 'android'
      ? `googlechrome://navigate?url=${CHROME_HOME_URL}`
      : 'googlechrome://';
  try {
    await Linking.openURL(deepLink);
  } catch {
    Alert.alert(t.chromeNotInstalledTitle, t.chromeNotInstalledDesc, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.open,
        onPress: () => {
          void Linking.openURL(
            Platform.OS === 'android' ? CHROME_PLAY_STORE_URL : CHROME_APP_STORE_URL
          ).catch(() => undefined);
        },
      },
    ]);
  }
}
