/**
 * Expo Config Plugin: PaiVate Android Universal Compatibility (Android 7.0 – 16+ / API 24–36+)
 *
 * Ensures PaiVate installs and runs smoothly across the widest possible range of
 * Android phones, tablets, foldables, and CarPlay AI Boxes (AION V, etc.):
 * - `usesCleartextTraffic="true"` so HTTP sites/routers work on Android 9+ (API 28+).
 * - `hardwareAccelerated="true"` & `largeHeap="true"` for dual-WebView Split Screen
 *   stability on older 2-3 GB RAM Android 7–11 devices and Car AI Boxes.
 * - `allowBackup="false"` to protect privacy and prevent Android Keystore
 *   `AEADBadTagException` crashes with `expo-secure-store` after OS restore.
 * - `resizeableActivity="true"` + `supportsPictureInPicture="true"` + `density`
 *   in `configChanges` for Android Multi-Window, DeX, Foldables, and Car displays.
 * - Android 11+ (API 30+) `<queries>` visibility for Google Maps (`com.google.android.apps.maps`)
 *   and external schemes (`http`, `https`, `tel`, `mailto`, `geo`, `google.navigation`, `line`).
 * - `android:required="false"` on GPS, fingerprint, face biometric, and touchscreen
 *   features so Google Play never hides PaiVate from tablets or Car AI Boxes lacking sensors.
 */
const QUERY_SCHEMES = [
  'http',
  'https',
  'tel',
  'mailto',
  'geo',
  'google.navigation',
  'line',
];

// Package visibility for side-by-side launching was removed with Split
// Screen / Maps / GAC (owner decision 2026-12-02).
const QUERY_PACKAGES = [];

const OPTIONAL_FEATURES = [
  'android.hardware.location',
  'android.hardware.location.gps',
  'android.hardware.fingerprint',
  'android.hardware.biometrics.face',
  'android.hardware.touchscreen',
];

function ensureQueryIntents(manifest) {
  if (!Array.isArray(manifest.queries) || manifest.queries.length === 0) {
    manifest.queries = [{}];
  }
  const queriesNode = manifest.queries[0];
  if (!Array.isArray(queriesNode.intent)) {
    queriesNode.intent = [];
  }
  if (!Array.isArray(queriesNode.package)) {
    queriesNode.package = [];
  }

  const existingSchemes = new Set(
    queriesNode.intent
      .flatMap((intent) => intent.data || [])
      .map((d) => d?.$?.['android:scheme'])
      .filter(Boolean)
  );

  for (const scheme of QUERY_SCHEMES) {
    if (existingSchemes.has(scheme)) continue;
    queriesNode.intent.push({
      action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
      category: [{ $: { 'android:name': 'android.intent.category.BROWSABLE' } }],
      data: [{ $: { 'android:scheme': scheme } }],
    });
  }

  const existingPackages = new Set(
    queriesNode.package.map((pkg) => pkg?.$?.['android:name']).filter(Boolean)
  );

  for (const pkgName of QUERY_PACKAGES) {
    if (existingPackages.has(pkgName)) continue;
    queriesNode.package.push({
      $: { 'android:name': pkgName },
    });
  }
}

function ensureOptionalFeatures(manifest) {
  if (!Array.isArray(manifest['uses-feature'])) {
    manifest['uses-feature'] = [];
  }
  const existingFeatures = new Map(
    manifest['uses-feature']
      .filter((f) => f?.$?.['android:name'])
      .map((f) => [f.$['android:name'], f])
  );

  for (const featureName of OPTIONAL_FEATURES) {
    const existing = existingFeatures.get(featureName);
    if (existing) {
      existing.$['android:required'] = 'false';
    } else {
      manifest['uses-feature'].push({
        $: {
          'android:name': featureName,
          'android:required': 'false',
        },
      });
    }
  }
}

function ensureDistractionOptimizedMeta(mainActivity, isStoreBuild) {
  const list = Array.isArray(mainActivity['meta-data'])
    ? mainActivity['meta-data']
    : [];

  const filtered = list.filter(
    (item) => item?.$?.['android:name'] !== 'distractionOptimized'
  );

  if (!isStoreBuild) {
    filtered.push({
      $: {
        'android:name': 'distractionOptimized',
        'android:value': 'true',
      },
    });
  }

  if (filtered.length > 0) {
    mainActivity['meta-data'] = filtered;
  } else {
    delete mainActivity['meta-data'];
  }
}

function applyAndroidCompatibility(manifest, options = {}) {
  const isStoreBuild =
    typeof options.isStoreBuild === 'boolean'
      ? options.isStoreBuild
      : process.env.EXPO_PUBLIC_PAIVATE_STORE_BUILD === '1';

  ensureQueryIntents(manifest);
  ensureOptionalFeatures(manifest);

  const application = manifest.application?.[0];
  if (application) {
    application.$ = application.$ || {};
    application.$['android:usesCleartextTraffic'] = 'true';
    application.$['android:hardwareAccelerated'] = 'true';
    application.$['android:allowBackup'] = 'false';
    application.$['android:largeHeap'] = 'true';

    const activities = application.activity || [];
    const mainActivity =
      activities.find((a) => a?.$?.['android:name'] === '.MainActivity') ||
      activities[0];

    if (mainActivity) {
      mainActivity.$ = mainActivity.$ || {};
      mainActivity.$['android:resizeableActivity'] = 'true';
      mainActivity.$['android:supportsPictureInPicture'] = 'true';

      const existingChanges = (mainActivity.$['android:configChanges'] || '')
        .split('|')
        .map((s) => s.trim())
        .filter(Boolean);
      const requiredChanges = [
        'keyboard',
        'keyboardHidden',
        'orientation',
        'screenSize',
        'screenLayout',
        'uiMode',
        'smallestScreenSize',
        'density',
      ];
      for (const change of requiredChanges) {
        if (!existingChanges.includes(change)) {
          existingChanges.push(change);
        }
      }
      mainActivity.$['android:configChanges'] = existingChanges.join('|');
      ensureDistractionOptimizedMeta(mainActivity, isStoreBuild);
    }
  }

  return manifest;
}

const withAndroidCompatibility = (config) => {
  const { withAndroidManifest } = require('@expo/config-plugins');
  return withAndroidManifest(config, (mod) => {
    applyAndroidCompatibility(mod.modResults.manifest);
    return mod;
  });
};

withAndroidCompatibility.applyAndroidCompatibility = applyAndroidCompatibility;
module.exports = withAndroidCompatibility;
