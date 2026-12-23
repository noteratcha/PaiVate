import { Linking, Platform } from 'react-native';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { useUsageQuotaStore } from '../store/useUsageQuotaStore';
import {
  BILLING_URLS,
  isEntitlementActive,
  PaidVipPlan,
  VIP_PLAN_CATALOG,
  VipEntitlement,
  VipPlanCatalogItem,
} from '../utils/premium';
import {
  isOwnerKey,
  isOwnerKeyCheckUrl,
  OWNER_KEY_CHECK_URL,
  OWNER_KEY_ENABLED,
  OwnerKeyResult,
  parseOwnerKeyReply,
} from '../utils/ownerKey';
import { fetchServerClockMs } from '../utils/secureStorageAdapter';
import {
  fetchStoreEntitlement,
  purchaseWithStore,
  restoreWithStore,
} from './revenueCat';

export interface BillingOperationResult {
  success: boolean;
  entitlement?: VipEntitlement;
  errorCode?: 'not_configured' | 'cancelled' | 'no_purchases' | 'unknown';
}

/**
 * Production Billing Service Adapter.
 * All purchases, restores, and entitlement refreshes go directly through
 * RevenueCat (Google Play Billing / Apple StoreKit). The on-device record
 * in SecureStore acts strictly as a short-lived cache (3-day offline grace).
 */
export function getVipCatalog(): readonly VipPlanCatalogItem[] {
  return VIP_PLAN_CATALOG;
}

const OWNER_KEY_TIMEOUT_MS = 15000;

/** Asks the owner's sheet over HTTPS. The key is not stored or logged. */
async function checkOwnerKeyOnline(key: string): Promise<OwnerKeyResult> {
  if (!isOwnerKeyCheckUrl(OWNER_KEY_CHECK_URL)) return 'wrong';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OWNER_KEY_TIMEOUT_MS);
  try {
    const response = await fetch(OWNER_KEY_CHECK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ key }),
      credentials: 'omit',
      signal: controller.signal,
    });
    return response.ok
      ? parseOwnerKeyReply(await response.text())
      : 'unavailable';
  } catch {
    return 'unavailable';
  } finally {
    clearTimeout(timer);
  }
}

/** Unlocks unlimited use with the owner key (spare key first, then the sheet). */
export async function unlockWithOwnerKey(
  input: string
): Promise<OwnerKeyResult> {
  const key = input.trim();
  if (!OWNER_KEY_ENABLED || !key) return 'wrong';
  const result = isOwnerKey(key) ? 'ok' : await checkOwnerKeyOnline(key);
  if (result === 'ok') {
    useSubscriptionStore.getState().applyEntitlement({
      plan: 'lifetime',
      status: 'active',
      source: 'owner',
      expiresAt: null,
      lastVerifiedAt: Date.now(),
    });
  }
  return result;
}

function isOwnerUnlocked(): boolean {
  const { source, isPremium } = useSubscriptionStore.getState();
  return source === 'owner' && isPremium;
}

async function syncWithStore(): Promise<void> {
  const entitlement = await fetchStoreEntitlement();
  // The store knows nothing about the owner key: do not let it reset it.
  if (entitlement && !isOwnerUnlocked()) {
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
    const result = await purchaseWithStore(plan);
    if (!result.ok) return { success: false, errorCode: result.reason };
    store.applyEntitlement(result.entitlement);
    return isEntitlementActive(result.entitlement)
      ? { success: true, entitlement: result.entitlement }
      : { success: false, errorCode: 'unknown' };
  } finally {
    store.setSyncing(false);
  }
}

export async function restoreVipPurchases(): Promise<BillingOperationResult> {
  const store = useSubscriptionStore.getState();
  store.setSyncing(true);
  try {
    const result = await restoreWithStore();
    if (!result.ok) return { success: false, errorCode: result.reason };
    store.applyEntitlement(result.entitlement);
    return isEntitlementActive(result.entitlement)
      ? { success: true, entitlement: result.entitlement }
      : { success: false, errorCode: 'no_purchases' };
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
