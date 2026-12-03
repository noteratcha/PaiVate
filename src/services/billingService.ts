import { Linking, Platform } from 'react-native';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { useUsageQuotaStore } from '../store/useUsageQuotaStore';
import {
  BILLING_URLS,
  getPlanCatalogItem,
  isEntitlementActive,
  PaidVipPlan,
  PAYWALL_ENABLED,
  VIP_PLAN_CATALOG,
  VipEntitlement,
  VipPlanCatalogItem,
} from '../utils/premium';
import { fetchServerClockMs } from '../utils/secureStorageAdapter';
import {
  fetchStoreEntitlement,
  purchaseWithStore,
  restoreWithStore,
} from './revenueCat';

export interface BillingOperationResult {
  success: boolean;
  entitlement?: VipEntitlement;
  isSandbox?: boolean;
  errorCode?: 'not_configured' | 'cancelled' | 'no_purchases' | 'unknown';
}

/**
 * Billing Service Adapter (Phase 1 -> Phase 2 ready).
 *
 * Phase 1 (current, `PAYWALL_ENABLED = false`):
 * - Uses the catalog from `premium.ts` (2026-12-03: ฿99 yearly / ฿199
 *   lifetime) in Sandbox Preview mode so the owner can verify the entire
 *   Paywall, VIP status card, 1-hour limit, and restore flow on a real phone.
 * - Syncs server time via `HEAD https://paivate.vercel.app/favicon.svg` to guard
 *   against device clock rollback tampering.
 *
 * Phase 2 (store builds, `PAYWALL_ENABLED`): purchase / restore / refresh go
 * through RevenueCat (`./revenueCat.ts`); the store is the source of truth
 * and the on-device record is only a cache with a 3-day offline grace.
 */
export function getVipCatalog(): readonly VipPlanCatalogItem[] {
  return VIP_PLAN_CATALOG;
}

/** Store builds: pull the latest VIP state from RevenueCat (if reachable). */
async function syncWithStore(): Promise<void> {
  if (!PAYWALL_ENABLED) return;
  const entitlement = await fetchStoreEntitlement();
  if (entitlement) {
    useSubscriptionStore.getState().applyEntitlement(entitlement);
  }
}

export async function initializeBilling(): Promise<void> {
  const serverNowMs = await fetchServerClockMs();
  const effectiveNow = serverNowMs ?? Date.now();

  if (serverNowMs !== null) {
    useUsageQuotaStore.getState().syncServerClock(serverNowMs);
  }
  useSubscriptionStore.getState().revalidateEntitlement(effectiveNow);
  await syncWithStore();
}

export async function refreshVipEntitlement(): Promise<void> {
  const store = useSubscriptionStore.getState();
  store.setSyncing(true);
  try {
    const serverNowMs = await fetchServerClockMs();
    const effectiveNow = serverNowMs ?? Date.now();
    if (serverNowMs !== null) {
      useUsageQuotaStore.getState().syncServerClock(serverNowMs);
    }
    store.revalidateEntitlement(effectiveNow);
    await syncWithStore();
  } finally {
    store.setSyncing(false);
  }
}

export async function purchaseVipPlan(
  plan: PaidVipPlan
): Promise<BillingOperationResult> {
  const store = useSubscriptionStore.getState();
  store.setSyncing(true);
  try {
    if (PAYWALL_ENABLED) {
      const result = await purchaseWithStore(plan);
      if (!result.ok) return { success: false, errorCode: result.reason };
      store.applyEntitlement(result.entitlement);
      return isEntitlementActive(result.entitlement)
        ? { success: true, entitlement: result.entitlement }
        : { success: false, errorCode: 'unknown' };
    }

    // Phase 1 Sandbox preview: grant realistic timed/lifetime entitlement locally.
    const item = getPlanCatalogItem(plan);
    const now = Date.now();
    const entitlement: VipEntitlement = {
      plan,
      status: 'active',
      source: 'sandbox',
      expiresAt: item.durationMs !== null ? now + item.durationMs : null,
      lastVerifiedAt: now,
    };
    store.applyEntitlement(entitlement, now);
    return { success: true, entitlement, isSandbox: true };
  } finally {
    store.setSyncing(false);
  }
}

export async function restoreVipPurchases(): Promise<BillingOperationResult> {
  const store = useSubscriptionStore.getState();
  store.setSyncing(true);
  try {
    if (PAYWALL_ENABLED) {
      const result = await restoreWithStore();
      if (!result.ok) return { success: false, errorCode: result.reason };
      store.applyEntitlement(result.entitlement);
      return isEntitlementActive(result.entitlement)
        ? { success: true, entitlement: result.entitlement }
        : { success: false, errorCode: 'no_purchases' };
    }

    const current: VipEntitlement = {
      plan: store.plan,
      status: store.status,
      source: store.source,
      expiresAt: store.expiresAt,
      lastVerifiedAt: store.lastVerifiedAt,
    };
    if (isEntitlementActive(current, Date.now())) {
      return { success: true, entitlement: current, isSandbox: true };
    }
    return { success: false, errorCode: 'no_purchases', isSandbox: true };
  } finally {
    store.setSyncing(false);
  }
}

export async function openManageSubscriptions(): Promise<void> {
  const url =
    Platform.OS === 'ios'
      ? BILLING_URLS.manageAppleSubscriptions
      : BILLING_URLS.manageGooglePlaySubscriptions;
  await Linking.openURL(url).catch(() => undefined);
}

export async function openLegalDocument(
  doc: 'privacy' | 'terms'
): Promise<void> {
  const url =
    doc === 'privacy'
      ? BILLING_URLS.privacyPolicy
      : BILLING_URLS.termsOfService;
  await Linking.openURL(url).catch(() => undefined);
}
