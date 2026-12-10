const fs = require('fs');
const path = require('path');

const REVENUECAT_TAG = '5.106.0';
const HYBRID_COMMON_TAG = '21.3.0';

const POD_BLOCK_MARKER = '# [PaiVate] RevenueCat Git Pods (CocoaPods trunk read-only fix)';

/**
 * Patches ios/Podfile to source RevenueCat and PurchasesHybridCommon directly
 * from RevenueCat's official GitHub tags. CocoaPods trunk froze before
 * PurchasesHybridCommon 21.3.0 / RevenueCat 5.106.0 (required by
 * react-native-purchases 12.1.0), causing `pod install` to fail with exit 31.
 */
function patchPodfileForRevenueCat(podfileContent) {
  if (podfileContent.includes(POD_BLOCK_MARKER)) {
    return podfileContent;
  }

  const injection = [
    `  ${POD_BLOCK_MARKER}`,
    `  pod 'RevenueCat', :git => 'https://github.com/RevenueCat/purchases-ios.git', :tag => '${REVENUECAT_TAG}', :modular_headers => true`,
    `  pod 'PurchasesHybridCommon', :git => 'https://github.com/RevenueCat/purchases-hybrid-common.git', :tag => '${HYBRID_COMMON_TAG}', :modular_headers => true`,
  ].join('\n');

  const targetMatch = podfileContent.match(/^(target\s+['"][^'"]+['"]\s+do\s*)$/m);
  if (targetMatch) {
    return podfileContent.replace(targetMatch[0], `${targetMatch[0]}\n${injection}`);
  }

  return `${podfileContent.trimEnd()}\n\n${injection}\n`;
}

const withRevenueCatPods = (config) => {
  const { withDangerousMod } = require('@expo/config-plugins');
  return withDangerousMod(config, [
    'ios',
    async (modConfig) => {
      const podfilePath = path.join(
        modConfig.modRequest.platformProjectRoot,
        'Podfile'
      );
      if (fs.existsSync(podfilePath)) {
        const original = fs.readFileSync(podfilePath, 'utf8');
        const patched = patchPodfileForRevenueCat(original);
        if (patched !== original) {
          fs.writeFileSync(podfilePath, patched, 'utf8');
        }
      }
      return modConfig;
    },
  ]);
};

withRevenueCatPods.patchPodfileForRevenueCat = patchPodfileForRevenueCat;
module.exports = withRevenueCatPods;
