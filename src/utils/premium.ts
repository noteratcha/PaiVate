/**
 * PaiVate Pro feature gating.
 *
 * Split Screen is PaiVate's flagship feature and is planned to require a
 * paid subscription. Until subscriptions launch, PAYWALL_ENABLED stays
 * false and every feature is free; the UI already marks Pro features.
 *
 * To launch: integrate in-app purchases (StoreKit / Google Play Billing,
 * e.g. via RevenueCat — needs an EAS Development Build, not Expo Go), set
 * `useSubscriptionStore.isPremium` from the verified purchase, then flip
 * PAYWALL_ENABLED to true.
 */
export type PremiumFeature = 'splitScreen';

export const PAYWALL_ENABLED = false;

const PREMIUM_FEATURES: ReadonlySet<PremiumFeature> = new Set<PremiumFeature>([
  'splitScreen',
]);

export function isPremiumFeature(feature: PremiumFeature): boolean {
  return PREMIUM_FEATURES.has(feature);
}

export function canUseFeature(
  feature: PremiumFeature,
  isPremium: boolean
): boolean {
  if (!PAYWALL_ENABLED || !isPremiumFeature(feature)) return true;
  return isPremium;
}
