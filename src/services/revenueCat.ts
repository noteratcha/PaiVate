import { Platform } from 'react-native';
import Purchases, {
  CustomerInfo,
  PURCHASES_ERROR_CODE,
  PurchasesPackage,
} from 'react-native-purchases';
import {
  BillingSource,
  entitlementFromStore,
  getPlanCatalogItem,
  PaidVipPlan,
  VIP_ENTITLEMENT_ID,
  VipEntitlement,
} from '../utils/premium';

/**
 * RevenueCat bridge for store builds (`PAYWALL_ENABLED`). Public SDK keys are
 * injected at build time (`EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` /
 * `EXPO_PUBLIC_REVENUECAT_IOS_KEY`) — they are meant to ship inside the app.
 *
 * No login: RevenueCat gives each install an anonymous App User ID. With the
 * dashboard's restore behaviour set to "Transfer to new App User ID", a
 * restore on a new phone moves VIP there and the old phone becomes free on
 * its next check → one device at a time (owner decision 2026-12-03).
 */
const API_KEY =
  Platform.OS === 'ios'
    ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY
    : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;

const STORE_SOURCE: BillingSource =
  Platform.OS === 'ios' ? 'app_store' : 'google_play';

let configured = false;

export type StoreResult =
  | { ok: true; entitlement: VipEntitlement }
  | { ok: false; reason: 'not_configured' | 'cancelled' | 'unknown' };

function ensureConfigured(): boolean {
  if (configured) return true;
  if (!API_KEY) return false;
  Purchases.configure({ apiKey: API_KEY });
  configured = true;
  return true;
}

function toEntitlement(info: CustomerInfo): VipEntitlement {
  const vip = info.entitlements.active[VIP_ENTITLEMENT_ID];
  return entitlementFromStore(
    vip
      ? {
          isActive: vip.isActive,
          productIdentifier: vip.productIdentifier,
          expirationDateMillis: vip.expirationDateMillis,
          periodType: vip.periodType,
          billingIssueDetectedAtMillis: vip.billingIssueDetectedAtMillis,
        }
      : null,
    STORE_SOURCE,
    Date.now()
  );
}

function isCancelled(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const err = error as { code?: unknown; userCancelled?: unknown };
  return (
    err.userCancelled === true ||
    err.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR
  );
}

/** Finds the offering package whose store product matches our catalog item. */
async function findPackage(plan: PaidVipPlan): Promise<PurchasesPackage | null> {
  const productId = getPlanCatalogItem(plan).storeProductId;
  const offerings = await Purchases.getOfferings();
  const packages = offerings.current?.availablePackages ?? [];
  return (
    packages.find(
      (pkg) => pkg.product.identifier.split(':')[0] === productId
    ) ?? null
  );
}

/** Latest VIP state from the store (null = not configured or offline). */
export async function fetchStoreEntitlement(): Promise<VipEntitlement | null> {
  if (!ensureConfigured()) return null;
  try {
    return toEntitlement(await Purchases.getCustomerInfo());
  } catch {
    return null;
  }
}

export async function purchaseWithStore(plan: PaidVipPlan): Promise<StoreResult> {
  if (!ensureConfigured()) return { ok: false, reason: 'not_configured' };
  try {
    const pkg = await findPackage(plan);
    if (!pkg) return { ok: false, reason: 'not_configured' };
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return { ok: true, entitlement: toEntitlement(customerInfo) };
  } catch (error) {
    return { ok: false, reason: isCancelled(error) ? 'cancelled' : 'unknown' };
  }
}

export async function restoreWithStore(): Promise<StoreResult> {
  if (!ensureConfigured()) return { ok: false, reason: 'not_configured' };
  try {
    return { ok: true, entitlement: toEntitlement(await Purchases.restorePurchases()) };
  } catch {
    return { ok: false, reason: 'unknown' };
  }
}
