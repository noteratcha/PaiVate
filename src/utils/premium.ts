/**
 * PaiVate VIP entitlement & monetization rules (Phase 1 — Play Store & RevenueCat ready).
 *
 * Confirmed business rules:
 * - Free users: 1 hour (3,600s) of active app usage per day (resets at local midnight).
 * - VIP users: Unlimited usage across the whole app (video apps, Car Mode, etc.).
 * - 2 paid plans (owner decision 2026-12-09):
 *   - Monthly:  $3 / month (Google Play Subscription `paivate_vip` -> `monthly-base`, auto-renews)
 *   - Lifetime: $10 once   (Google Play One-time product `paivate_vip_lifetime`)
 *
 * Keep `PAYWALL_ENABLED = false` until Phase 2 (Google Play Billing / RevenueCat)
 * is live. In Phase 1, the owner can enable the built-in Preview Sandbox toggle
 * in Settings to test the 1-hour limit, 5-minute warning, and the Paywall live.
 */

/** Same switch as OWNER_KEY_ENABLED in ownerKey.ts (kept local: this module has no imports). */
const OWNER_BUILD: boolean = process.env.EXPO_PUBLIC_PAIVATE_OWNER_KEY === '1';

export type PremiumFeature = 'unlimitedDailyUsage';

export type VipPlan = 'free' | 'weekly' | 'monthly' | 'yearly' | 'lifetime';
export type PaidVipPlan = Exclude<VipPlan, 'free'>;

export type VipStatus =
  | 'none'
  | 'trial'
  | 'active'
  | 'grace'
  | 'expired'
  | 'revoked';

export type BillingSource =
  | 'none'
  | 'google_play'
  | 'app_store'
  | 'sandbox'
  /** Unlocked with the owner key (sideload builds only). */
  | 'owner';

export interface VipEntitlement {
  plan: VipPlan;
  status: VipStatus;
  source: BillingSource;
  /** Epoch ms when the current subscription period ends (`null` for lifetime / free). */
  expiresAt: number | null;
  /** Epoch ms of the last authoritative verification (RevenueCat / Play Billing). */
  lastVerifiedAt: number | null;
}

export interface VipPlanCatalogItem {
  plan: PaidVipPlan;
  storeProductId: string;
  playBasePlanId: string | null;
  priceThb: number;
  priceDisplayThb: string;
  priceDisplayUsd: string;
  savingsPercent?: number;
  badgeType?: 'bestValue' | 'oneTime' | 'popular';
  durationMs: number | null;
}

/**
 * Production billing switch: always enabled for commercial release.
 * Enforces the 1-hour/day free quota and requires verified Google Play /
 * Apple App Store purchases via RevenueCat (zero sandbox/test bypasses).
 */
export const PAYWALL_ENABLED: boolean = true;

/** RevenueCat entitlement identifier that unlocks VIP (both plans attach to it). */
export const VIP_ENTITLEMENT_ID = 'vip';

/**
 * Owner decision 2026-12-03: one VIP purchase is active on ONE device at a
 * time. Restoring on a new device moves VIP there (the old device becomes
 * free). Enforced in Phase 2 by RevenueCat ("Transfer" restore behaviour,
 * anonymous App User ID per install) — see docs/PROGRESS.md Phase 2.
 */
export const VIP_MAX_DEVICES = 1;

/**
 * A store-verified VIP stays valid offline for this long after the last
 * successful check. Keeps "one device at a time" meaningful: a device whose
 * VIP was moved elsewhere loses it within 3 days even if it stays offline.
 */
export const OFFLINE_GRACE_MS = 3 * 24 * 60 * 60 * 1000;

/** Lifetime VIP is re-checked on the same schedule (refunds, device moves). */
export const LIFETIME_REVERIFY_MS = OFFLINE_GRACE_MS;

export const BILLING_URLS = {
  privacyPolicy: 'https://paivate.vercel.app/privacy',
  termsOfService: 'https://paivate.vercel.app/terms',
  manageGooglePlaySubscriptions:
    'https://play.google.com/store/account/subscriptions?package=com.noteratcha.paivate',
  manageAppleSubscriptions: 'https://apps.apple.com/account/subscriptions',
} as const;

/**
 * Owner decision 2026-12-09: two plans — Lifetime $10 (one-time) and
 * Monthly $3 (auto-renewing). Weekly / yearly were removed from sale; their
 * types stay so entitlement logic can still read any old store records.
 */
export const VIP_PLAN_CATALOG: readonly VipPlanCatalogItem[] = [
  {
    plan: 'lifetime',
    storeProductId: 'paivate_vip_lifetime',
    playBasePlanId: null,
    priceThb: 349,
    priceDisplayThb: '฿349',
    priceDisplayUsd: '$10',
    badgeType: 'oneTime',
    durationMs: null,
  },
  {
    plan: 'monthly',
    storeProductId: 'paivate_vip',
    playBasePlanId: 'monthly-base',
    priceThb: 99,
    priceDisplayThb: '฿99',
    priceDisplayUsd: '$3',
    durationMs: 30 * 24 * 60 * 60 * 1000,
  },
] as const;

const PREMIUM_FEATURES: ReadonlySet<PremiumFeature> = new Set<PremiumFeature>([
  'unlimitedDailyUsage',
]);

export function getPlanCatalogItem(plan: PaidVipPlan): VipPlanCatalogItem {
  const found = VIP_PLAN_CATALOG.find((item) => item.plan === plan);
  if (!found) {
    return VIP_PLAN_CATALOG[0];
  }
  return found;
}

export function isPremiumFeature(feature: PremiumFeature): boolean {
  return PREMIUM_FEATURES.has(feature);
}

/**
 * Evaluates whether a cached VIP entitlement grants active VIP access right now.
 * Pure & deterministic so it can be thoroughly unit tested.
 */
export function isEntitlementActive(
  entitlement: VipEntitlement,
  nowMs: number = Date.now(),
  storeBuild: boolean = PAYWALL_ENABLED,
  ownerBuild: boolean = OWNER_BUILD
): boolean {
  if (entitlement.plan === 'free') return false;
  // Owner key: no store to re-check with, but only in builds that allow it.
  if (entitlement.source === 'owner') {
    return ownerBuild && entitlement.status === 'active';
  }
  // Sandbox (Phase 1 preview) "purchases" are free and stored on-device:
  // they must never unlock VIP once real billing is live (BUG-029).
  if (storeBuild && entitlement.source === 'sandbox') return false;
  // Store builds: a cached VIP must have been confirmed by the store recently
  // (offline grace), so a moved / refunded purchase cannot live on forever.
  if (storeBuild) {
    if (entitlement.lastVerifiedAt === null) return false;
    if (nowMs - entitlement.lastVerifiedAt > OFFLINE_GRACE_MS) return false;
  }
  if (
    entitlement.status !== 'active' &&
    entitlement.status !== 'trial' &&
    entitlement.status !== 'grace'
  ) {
    return false;
  }

  // Lifetime never expires unless explicitly revoked (e.g. Google Play refund).
  if (entitlement.plan === 'lifetime') {
    return true;
  }

  // Recurring subscriptions must have a valid future expiration timestamp.
  if (entitlement.expiresAt === null || !Number.isFinite(entitlement.expiresAt)) {
    return false;
  }
  return nowMs < entitlement.expiresAt;
}

/**
 * Returns true if the cached entitlement is old enough to warrant a silent
 * background refresh with RevenueCat / Google Play when online.
 */
export function needsEntitlementRefresh(
  entitlement: VipEntitlement,
  nowMs: number = Date.now()
): boolean {
  if (
    entitlement.plan === 'free' ||
    entitlement.source === 'sandbox' ||
    entitlement.source === 'owner'
  ) {
    return false;
  }
  if (entitlement.lastVerifiedAt === null) return true;
  const maxAge =
    entitlement.plan === 'lifetime' ? LIFETIME_REVERIFY_MS : OFFLINE_GRACE_MS;
  return nowMs - entitlement.lastVerifiedAt >= maxAge;
}

export function isPaywallActive(): boolean {
  return PAYWALL_ENABLED;
}

export function canUseFeature(
  feature: PremiumFeature,
  isPremium: boolean
): boolean {
  if (!isPaywallActive() || !isPremiumFeature(feature)) {
    return true;
  }
  return isPremium;
}

/**
 * Minimal view of RevenueCat's `PurchasesEntitlementInfo` (kept local so this
 * module stays free of native imports and unit-testable in Node).
 */
export interface StoreEntitlementSnapshot {
  isActive: boolean;
  productIdentifier: string;
  expirationDateMillis: number | null;
  periodType: string;
  billingIssueDetectedAtMillis?: number | null;
}

/** Converts the store's view of the `vip` entitlement into PaiVate's record. */
export function entitlementFromStore(
  snapshot: StoreEntitlementSnapshot | null | undefined,
  source: BillingSource,
  nowMs: number = Date.now()
): VipEntitlement {
  if (!snapshot || !snapshot.isActive) {
    return {
      plan: 'free',
      status: 'none',
      source,
      expiresAt: null,
      lastVerifiedAt: nowMs,
    };
  }
  const lifetimeId = getPlanCatalogItem('lifetime').storeProductId;
  const isLifetime = snapshot.productIdentifier.split(':')[0] === lifetimeId;
  const status: VipStatus =
    snapshot.periodType === 'TRIAL'
      ? 'trial'
      : snapshot.billingIssueDetectedAtMillis
        ? 'grace'
        : 'active';
  const plan: PaidVipPlan = isLifetime
    ? 'lifetime'
    : snapshot.productIdentifier.includes('yearly')
      ? 'yearly'
      : 'monthly';
  return {
    plan,
    status,
    source,
    expiresAt: isLifetime ? null : snapshot.expirationDateMillis,
    lastVerifiedAt: nowMs,
  };
}
