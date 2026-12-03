const fs = require('fs');
const path = require('path');
const {
  IOSConfig,
  withDangerousMod,
  withEntitlementsPlist,
  withInfoPlist,
  withXcodeProject,
} = require('@expo/config-plugins');

const DEFAULT_CARPLAY_ENTITLEMENT = 'com.apple.developer.carplay-audio';
const CARPLAY_NATIVE_FILES = [
  'CarPlaySceneDelegate.swift',
  'PaiVateCarPlayBridge.m',
];

/**
 * Resolves the list of CarPlay entitlement keys from (in priority order):
 * 1. Environment variable `PAIVATE_CARPLAY_ENTITLEMENT` (comma-separated supported)
 * 2. Plugin options `entitlements` (array) or `entitlement` (string) in `app.json`
 * 3. Default `com.apple.developer.carplay-audio`
 */
function resolveCarPlayEntitlements(props = {}) {
  const envOverride = (process.env.PAIVATE_CARPLAY_ENTITLEMENT || '').trim();
  if (envOverride) {
    return envOverride
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (Array.isArray(props.entitlements) && props.entitlements.length > 0) {
    return props.entitlements
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  if (typeof props.entitlement === 'string' && props.entitlement.trim()) {
    return [props.entitlement.trim()];
  }

  return [DEFAULT_CARPLAY_ENTITLEMENT];
}

/**
 * Injects the configured Apple CarPlay entitlement key(s) into ios/*.entitlements.
 * Note: Your Apple Developer App ID must have the matching CarPlay entitlement
 * approved by Apple and enabled in your Provisioning Profile before building.
 */
function withCarPlayEntitlement(config, entitlements) {
  return withEntitlementsPlist(config, (cfg) => {
    for (const key of entitlements) {
      cfg.modResults[key] = true;
    }
    return cfg;
  });
}

/**
 * Configures Info.plist with:
 * - Background audio mode (when enabled)
 * - `PaiVateCarPlayEntitlement` so CarPlaySceneDelegate adapts its templates to
 *   the exact Apple-approved category (Audio vs Driving Task vs Navigation)
 * - `UIApplicationSceneManifest` declaring BOTH:
 *     1. Phone scene (`UIWindowSceneSessionRoleApplication` -> Expo SDK 58 SceneDelegate)
 *     2. CarPlay scene (`CPTemplateApplicationSceneSessionRoleApplication` -> CarPlaySceneDelegate)
 */
function withCarPlayInfoPlist(config, { entitlements, enableBackgroundAudio }) {
  return withInfoPlist(config, (cfg) => {
    const plist = cfg.modResults;

    if (enableBackgroundAudio) {
      const existingModes = Array.isArray(plist.UIBackgroundModes)
        ? plist.UIBackgroundModes
        : [];
      if (!existingModes.includes('audio')) {
        plist.UIBackgroundModes = [...existingModes, 'audio'];
      }
    }

    plist.PaiVateCarPlayEntitlement = entitlements[0] || DEFAULT_CARPLAY_ENTITLEMENT;

    const existingManifest = plist.UIApplicationSceneManifest || {};
    const existingConfigs = existingManifest.UISceneConfigurations || {};

    const phoneScenes =
      Array.isArray(existingConfigs.UIWindowSceneSessionRoleApplication) &&
      existingConfigs.UIWindowSceneSessionRoleApplication.length > 0
        ? existingConfigs.UIWindowSceneSessionRoleApplication
        : [
            {
              UISceneClassName: 'UIWindowScene',
              UISceneConfigurationName: 'Default Configuration',
              UISceneDelegateClassName: '$(PRODUCT_MODULE_NAME).SceneDelegate',
            },
          ];

    plist.UIApplicationSceneManifest = {
      ...existingManifest,
      UIApplicationSupportsMultipleScenes: true,
      UISceneConfigurations: {
        ...existingConfigs,
        UIWindowSceneSessionRoleApplication: phoneScenes,
        CPTemplateApplicationSceneSessionRoleApplication: [
          {
            UISceneClassName: 'CPTemplateApplicationScene',
            UISceneConfigurationName: 'PaiVateCarPlayScene',
            UISceneDelegateClassName: '$(PRODUCT_MODULE_NAME).CarPlaySceneDelegate',
          },
        ],
      },
    };

    return cfg;
  });
}

/**
 * Copies native CarPlay source files (Swift delegate + ObjC UserDefaults bridge)
 * from plugins/ios/ into ios/<ProjectName>/.
 */
function withCarPlaySourceFiles(config) {
  return withDangerousMod(config, [
    'ios',
    async (cfg) => {
      const projectName = cfg.modRequest.projectName;
      for (const filename of CARPLAY_NATIVE_FILES) {
        const srcFile = path.join(
          cfg.modRequest.projectRoot,
          'plugins',
          'ios',
          filename
        );
        const dstFile = path.join(
          cfg.modRequest.platformProjectRoot,
          projectName,
          filename
        );

        if (!fs.existsSync(srcFile)) {
          throw new Error(`[withCarPlay] Missing native template: ${srcFile}`);
        }

        fs.mkdirSync(path.dirname(dstFile), { recursive: true });
        fs.copyFileSync(srcFile, dstFile);
      }
      return cfg;
    },
  ]);
}

/**
 * Registers CarPlay native source files and links CarPlay.framework + MediaPlayer.framework.
 */
function withCarPlayXcodeProject(config) {
  return withXcodeProject(config, (cfg) => {
    const project = cfg.modResults;
    const projectName = cfg.modRequest.projectName;
    const target = IOSConfig.XcodeUtils.getApplicationNativeTarget({
      project,
      projectName,
    });

    for (const filename of CARPLAY_NATIVE_FILES) {
      IOSConfig.XcodeUtils.addBuildSourceFileToGroup({
        filepath: `${projectName}/${filename}`,
        groupName: projectName,
        project,
        targetUuid: target.uuid,
      });
    }

    project.addFramework('CarPlay.framework', { target: target.uuid, link: true });
    project.addFramework('MediaPlayer.framework', { target: target.uuid, link: true });

    return cfg;
  });
}

/**
 * Ensures UIBackgroundModes includes "audio" even in free sideload builds.
 */
function withBackgroundAudioPlist(config) {
  return withInfoPlist(config, (cfg) => {
    const plist = cfg.modResults;
    const existingModes = Array.isArray(plist.UIBackgroundModes)
      ? plist.UIBackgroundModes
      : [];
    if (!existingModes.includes('audio')) {
      plist.UIBackgroundModes = [...existingModes, 'audio'];
    }
    return cfg;
  });
}

function withCarPlay(config, props = {}) {
  const enableBackgroundAudio = props.enableBackgroundAudio !== false;

  // Free sideloading (SideStore / iLoader with a free Apple ID) cannot sign
  // restricted `com.apple.developer.carplay-*` entitlements. When
  // PAIVATE_SIDELOAD=1 is set (used by the GitHub Actions unsigned IPA build),
  // keep Background Audio in Info.plist but omit the CarPlay entitlement/scene.
  //
  // CarPlay is also OFF unless enabled (app.json `"enabled": true` or env
  // PAIVATE_CARPLAY=1): the current CarPlay UI opens web pages from the car
  // screen, which the CarPlay guidelines do not allow. Keep it off for store
  // submissions until Phase 1 of docs/CAR_PLATFORM_PLAN.md is done.
  const carPlayEnabled =
    process.env.PAIVATE_CARPLAY === '1' || props.enabled === true;
  if (process.env.PAIVATE_SIDELOAD === '1' || !carPlayEnabled) {
    return enableBackgroundAudio ? withBackgroundAudioPlist(config) : config;
  }

  const entitlements = resolveCarPlayEntitlements(props);

  config = withCarPlayEntitlement(config, entitlements);
  config = withCarPlayInfoPlist(config, { entitlements, enableBackgroundAudio });
  config = withCarPlaySourceFiles(config);
  config = withCarPlayXcodeProject(config);
  return config;
}

withCarPlay.resolveCarPlayEntitlements = resolveCarPlayEntitlements;

module.exports = withCarPlay;
