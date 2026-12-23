/**
 * Expo Config Plugin: Android Auto (Media category) — car plan Phase 4.
 *
 * Declares the media service of modules/paivate-media-session, its two
 * foreground-service permissions and the Android Auto meta-data.
 *
 * OFF for Google Play builds (EXPO_PUBLIC_PAIVATE_STORE_BUILD=1): with the
 * car meta-data every update goes through Google's car review, and a failed
 * review blocks updates of the whole app. Set PAIVATE_ANDROID_AUTO=1 to turn
 * it on there once Phase 5 (Play Console opt-in) starts.
 */
const SERVICE = 'com.noteratcha.paivate.mediasession.PaiVateMediaService';
const PERMISSIONS = [
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
];
const META_DATA = {
  'com.google.android.gms.car.application': '@xml/paivate_automotive_app_desc',
  'androidx.car.app.TintableAttributionIcon': '@drawable/paivate_media_icon',
};
const ACTIONS = [
  'androidx.media3.session.MediaLibraryService',
  'android.media.browse.MediaBrowserService',
];

const nameOf = (node) => node?.$?.['android:name'];

function isAndroidAutoEnabled(env = process.env) {
  return (
    env.EXPO_PUBLIC_PAIVATE_STORE_BUILD !== '1' || env.PAIVATE_ANDROID_AUTO === '1'
  );
}

function applyAndroidAuto(manifest, enabled = isAndroidAutoEnabled()) {
  const application = manifest.application?.[0];
  if (!enabled || !application) return manifest;

  manifest['uses-permission'] = manifest['uses-permission'] || [];
  for (const permission of PERMISSIONS) {
    if (!manifest['uses-permission'].some((p) => nameOf(p) === permission)) {
      manifest['uses-permission'].push({ $: { 'android:name': permission } });
    }
  }

  application['meta-data'] = (application['meta-data'] || []).filter(
    (m) => !(nameOf(m) in META_DATA)
  );
  for (const [name, resource] of Object.entries(META_DATA)) {
    application['meta-data'].push({
      $: { 'android:name': name, 'android:resource': resource },
    });
  }

  application.service = (application.service || []).filter(
    (s) => nameOf(s) !== SERVICE
  );
  application.service.push({
    $: {
      'android:name': SERVICE,
      'android:exported': 'true',
      'android:foregroundServiceType': 'mediaPlayback',
    },
    'intent-filter': [
      { action: ACTIONS.map((name) => ({ $: { 'android:name': name } })) },
    ],
  });
  return manifest;
}

/**
 * Parked app trial: Android Auto (phone on Android 15+) can run the app itself
 * on the car display. Android Auto opens it only while the car is parked and
 * exits it when the car moves; PaiVate must never try to work around that.
 * https://developer.android.com/training/cars/parked/auto
 *
 * OFF unless PAIVATE_PARKED_APP=1. Tried 2026-12-24 (Android Auto 18.2, DHU):
 * it refuses PaiVate ("Not allowed native app 2"), because only games are open
 * so far or because the APK is not from Google Play. Do not declare "game".
 * Try again when Google opens the video category on Android Auto.
 */
const CAR_LAUNCHER = 'android.intent.category.CAR_LAUNCHER';

function isParkedAppEnabled(env = process.env) {
  return env.PAIVATE_PARKED_APP === '1';
}

function applyParkedApp(manifest, enabled = isParkedAppEnabled()) {
  const application = manifest.application?.[0];
  const activity = application?.activity?.find((a) => nameOf(a) === '.MainActivity');
  if (!enabled || !activity) return manifest;

  application.$ = { ...application.$, 'android:appCategory': 'video' };
  const filters = (activity['intent-filter'] = activity['intent-filter'] || []);
  const declared = filters.some((f) => f.category?.some((c) => nameOf(c) === CAR_LAUNCHER));
  if (!declared) {
    filters.push({
      action: [{ $: { 'android:name': 'android.intent.action.MAIN' } }],
      category: [{ $: { 'android:name': CAR_LAUNCHER } }],
    });
  }
  return manifest;
}

const withAndroidAuto = (config) => {
  const { withAndroidManifest } = require('@expo/config-plugins');
  return withAndroidManifest(config, (mod) => {
    applyAndroidAuto(mod.modResults.manifest);
    applyParkedApp(mod.modResults.manifest);
    return mod;
  });
};

withAndroidAuto.applyAndroidAuto = applyAndroidAuto;
withAndroidAuto.isAndroidAutoEnabled = isAndroidAutoEnabled;
withAndroidAuto.applyParkedApp = applyParkedApp;
withAndroidAuto.isParkedAppEnabled = isParkedAppEnabled;
module.exports = withAndroidAuto;
