const { withAppBuildGradle } = require('@expo/config-plugins');

/**
 * Release signing for Google Play (store `.aab` builds).
 *
 * When the environment variable PAIVATE_UPLOAD_STORE_FILE points to the upload
 * keystore (set only by .github/workflows/build-android-aab.yml from GitHub
 * Secrets), `release` builds are signed with it. Without it nothing changes:
 * sideload test APKs keep the default debug signing.
 *
 * Env vars read by Gradle at build time (never written into the repo):
 *   PAIVATE_UPLOAD_STORE_FILE, PAIVATE_UPLOAD_STORE_PASSWORD,
 *   PAIVATE_UPLOAD_KEY_ALIAS, PAIVATE_UPLOAD_KEY_PASSWORD
 */
const MARKER = '// PaiVate upload signing';

const RELEASE_SIGNING = `
        release {
            ${MARKER}
            if (System.getenv('PAIVATE_UPLOAD_STORE_FILE')) {
                storeFile file(System.getenv('PAIVATE_UPLOAD_STORE_FILE'))
                storePassword System.getenv('PAIVATE_UPLOAD_STORE_PASSWORD')
                keyAlias System.getenv('PAIVATE_UPLOAD_KEY_ALIAS')
                keyPassword System.getenv('PAIVATE_UPLOAD_KEY_PASSWORD')
            }
        }`;

function applyReleaseSigning(gradle) {
  if (gradle.includes(MARKER)) return gradle;

  // 1. Add a `release` signing config after the template's `debug` one.
  const signingStart = gradle.indexOf('signingConfigs {');
  const debugStart = gradle.indexOf('debug {', signingStart);
  const debugEnd = gradle.indexOf('}', debugStart);
  if (signingStart < 0 || debugStart < 0 || debugEnd < 0) {
    throw new Error('[withReleaseSigning] signingConfigs.debug not found in app/build.gradle');
  }
  gradle =
    gradle.slice(0, debugEnd + 1) + RELEASE_SIGNING + gradle.slice(debugEnd + 1);

  // 2. Use it for the `release` build type when the keystore is provided.
  const buildTypes = gradle.indexOf('buildTypes {');
  const releaseType = gradle.indexOf('release {', buildTypes);
  const target = 'signingConfig signingConfigs.debug';
  const line = gradle.indexOf(target, releaseType);
  if (buildTypes < 0 || releaseType < 0 || line < 0) {
    throw new Error('[withReleaseSigning] buildTypes.release signingConfig not found');
  }
  return (
    gradle.slice(0, line) +
    "signingConfig System.getenv('PAIVATE_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug" +
    gradle.slice(line + target.length)
  );
}

function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') {
      throw new Error('[withReleaseSigning] only Groovy app/build.gradle is supported');
    }
    cfg.modResults.contents = applyReleaseSigning(cfg.modResults.contents);
    return cfg;
  });
}

withReleaseSigning.applyReleaseSigning = applyReleaseSigning;

module.exports = withReleaseSigning;
