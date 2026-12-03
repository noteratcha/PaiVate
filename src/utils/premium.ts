/**
 * PaiVate VIP entitlement & monetization rules (Phase 1 — Play Store & RevenueCat ready).
 *
 * Confirmed business rules:
 * - Free users: 1 hour (3,600s) of active app usage per day (resets at local midnight).
 * - VIP users: Unlimited usage across the whole app (video apps, Car Mode, etc.).
 * - 2 paid plans (owner decision 2026-12-03):
 *   - Yearly:   ฿99 / year (Google Play Subscription `paivate_vip` -> `yearly-base`, auto-renews)
 *   - Lifetime: ฿199 once  (Google Play One-time product `paivate_vip_lifetime`)
 *
 * Keep `PAYWALL_ENABLED = false` until Phase 2 (Google Play Billing / RevenueCat)
 * is live. In Phase 1, the owner can enable the built-in Preview Sandbox toggle
 * in Settings to test the 1-hour limit, 5-minute warning, and the Paywall live.
 */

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
  | 'sandbox';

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

/** Master production kill-switch. Flip to `true` when launching Google Play Billing. */
export const PAYWALL_ENABLED = false;

/**
 * Owner decision 2026-12-03: one VIP purchase is active on ONE device at a
 * time. Restoring on a new device moves VIP there (the old device becomes
 * free). Enforced in Phase 2 by RevenueCat ("Transfer" restore behaviour,
 * anonymous App User ID per install) — see docs/PROGRESS.md Phase 2.
 */
export const VIP_MAX_DEVICES = 1;

/** Offline grace window for recurring plans (7 days) when driving without signal. */
export const OFFLINE_GRACE_MS = 7 * 24 * 60 * 60 * 1000;

/** Silent online re-verify window for Lifetime VIP to stop refund-then-offline abuse. */
export const LIFETIME_REVERIFY_MS = 14 * 24 * 60 * 60 * 1000;

export const BILLING_URLS = {
  privacyPolicy: 'https://paivate.vercel.app/privacy',
  termsOfService: 'https://paivate.vercel.app/terms',
  manageGooglePlaySubscriptions:
    'https://play.google.com/store/account/subscriptions?package=com.noteratcha.paivate',
  manageAppleSubscriptions: 'https://apps.apple.com/account/subscriptions',
} as const;

/**
 * Owner decision 2026-12-03: two plans — Lifetime ฿199 (one-time) and
 * Yearly ฿99 (auto-renewing). Weekly / monthly were removed from sale; their
 * types stay so entitlement logic can still read any old store records.
 */
export const VIP_PLAN_CATALOG: readonly VipPlanCatalogItem[] = [
  {
    plan: 'lifetime',
    storeProductId: 'paivate_vip_lifetime',
    playBasePlanId: null,
    priceThb: 199,
    priceDisplayThb: '฿199',
    priceDisplayUsd: '$5.99',
    badgeType: 'oneTime',
    durationMs: null,
  },
  {
    plan: 'yearly',
    storeProductId: 'paivate_vip',
    playBasePlanId: 'yearly-base',
    priceThb: 99,
    priceDisplayThb: '฿99',
    priceDisplayUsd: '$2.99',
    durationMs: 365 * 24 * 60 * 60 * 1000,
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
  nowMs: number = Date.now()
): boolean {
  if (entitlement.plan === 'free') return false;
  // Sandbox (Phase 1 preview) "purchases" are free and stored on-device:
  // they must never unlock VIP once real billing is live (BUG-029).
  if (PAYWALL_ENABLED && entitlement.source === 'sandbox') return false;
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
  if (entitlement.plan === 'free' || entitlement.source === 'sandbox') {
    return false;
  }
  if (entitlement.lastVerifiedAt === null) return true;
  const maxAge =
    entitlement.plan === 'lifetime' ? LIFETIME_REVERIFY_MS : OFFLINE_GRACE_MS;
  return nowMs - entitlement.lastVerifiedAt >= maxAge;
}

export function isPaywallActive(sandboxEnforcePaywall = false): boolean {
  return PAYWALL_ENABLED || (!PAYWALL_ENABLED && sandboxEnforcePaywall);
}

export function canUseFeature(
  feature: PremiumFeature,
  isPremium: boolean,
  sandboxEnforcePaywall = false
): boolean {
  if (!isPaywallActive(sandboxEnforcePaywall) || !isPremiumFeature(feature)) {
    return true;
  }
  return isPremium;
}
