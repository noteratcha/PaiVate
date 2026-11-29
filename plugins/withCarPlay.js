const fs = require('fs');
const path = require('path');
const {
  IOSConfig,
  withDangerousMod,
  withEntitlementsPlist,
  withInfoPlist,
  withXcodeProject,
} = require('@expo/config-plugins');

const CARPLAY_DELEGATE_FILENAME = 'CarPlaySceneDelegate.swift';

/**
 * Adds the official Apple CarPlay Audio entitlement to the iOS app.
 * Note: Your Apple Developer account must have the CarPlay Audio entitlement
 * approved for the configured bundleIdentifier before building for a physical device.
 */
function withCarPlayEntitlement(config) {
  return withEntitlementsPlist(config, (cfg) => {
    cfg.modResults['com.apple.developer.carplay-audio'] = true;
    return cfg;
  });
}

/**
 * Configures Info.plist with background audio and the CarPlay Scene Manifest.
 * Leaving UIWindowSceneSessionRoleApplication omitted allows ExpoAppDelegate
 * to keep managing the primary iPhone window cleanly.
 */
function withCarPlayInfoPlist(config) {
  return withInfoPlist(config, (cfg) => {
    const plist = cfg.modResults;

    const existingModes = Array.isArray(plist.UIBackgroundModes)
      ? plist.UIBackgroundModes
      : [];
    if (!existingModes.includes('audio')) {
      plist.UIBackgroundModes = [...existingModes, 'audio'];
    }

    const existingManifest = plist.UIApplicationSceneManifest || {};
    const existingConfigs = existingManifest.UISceneConfigurations || {};

    plist.UIApplicationSceneManifest = {
      ...existingManifest,
      UIApplicationSupportsMultipleScenes: true,
      UISceneConfigurations: {
        ...existingConfigs,
        CPTemplateApplicationSceneSessionRoleApplication: [
          {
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
 * Copies plugins/ios/CarPlaySceneDelegate.swift into ios/<ProjectName>/.
 */
function withCarPlaySourceFile(config) {
  return withDangerousMod(config, [
    'ios',
    async (cfg) => {
      const projectName = cfg.modRequest.projectName;
      const srcFile = path.join(
        cfg.modRequest.projectRoot,
        'plugins',
        'ios',
        CARPLAY_DELEGATE_FILENAME
      );
      const dstFile = path.join(
        cfg.modRequest.platformProjectRoot,
        projectName,
        CARPLAY_DELEGATE_FILENAME
      );

      if (!fs.existsSync(srcFile)) {
        throw new Error(`[withCarPlay] Missing native template: ${srcFile}`);
      }

      fs.mkdirSync(path.dirname(dstFile), { recursive: true });
      fs.copyFileSync(srcFile, dstFile);
      return cfg;
    },
  ]);
}

/**
 * Registers CarPlaySceneDelegate.swift and links CarPlay.framework in the Xcode project.
 */
function withCarPlayXcodeProject(config) {
  return withXcodeProject(config, (cfg) => {
    const project = cfg.modResults;
    const projectName = cfg.modRequest.projectName;
    const target = IOSConfig.XcodeUtils.getApplicationNativeTarget({
      project,
      projectName,
    });

    IOSConfig.XcodeUtils.addBuildSourceFileToGroup({
      filepath: `${projectName}/${CARPLAY_DELEGATE_FILENAME}`,
      groupName: projectName,
      project,
      targetUuid: target.uuid,
    });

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

module.exports = function withCarPlay(config) {
  // Free sideloading (AltStore / SideStore with a free Apple ID) cannot sign
  // the restricted `com.apple.developer.carplay-audio` entitlement. When
  // PAIVATE_SIDELOAD=1 is set (used by the GitHub Actions unsigned IPA build),
  // keep Background Audio in Info.plist but omit the CarPlay entitlement/scene.
  if (process.env.PAIVATE_SIDELOAD === '1') {
    return withBackgroundAudioPlist(config);
  }

  config = withCarPlayEntitlement(config);
  config = withCarPlayInfoPlist(config);
  config = withCarPlaySourceFile(config);
  config = withCarPlayXcodeProject(config);
  return config;
};
