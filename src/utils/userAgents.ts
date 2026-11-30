export const IOS_MOBILE_USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

export const IOS_DESKTOP_USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';

// Chrome official Universal Reduced User-Agent (used across Android 7–16+
// so sites like Google Maps, YouTube, and streaming portals behave consistently).
export const ANDROID_MOBILE_USER_AGENT =
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Mobile Safari/537.36';

export const ANDROID_DESKTOP_USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36';

export const MOBILE_USER_AGENT = IOS_MOBILE_USER_AGENT;
export const DESKTOP_USER_AGENT = IOS_DESKTOP_USER_AGENT;

export function getUserAgent(
  isDesktopMode: boolean,
  platform: 'ios' | 'android' = 'ios'
): string {
  if (platform === 'android') {
    return isDesktopMode ? ANDROID_DESKTOP_USER_AGENT : ANDROID_MOBILE_USER_AGENT;
  }
  return isDesktopMode ? IOS_DESKTOP_USER_AGENT : IOS_MOBILE_USER_AGENT;
}
