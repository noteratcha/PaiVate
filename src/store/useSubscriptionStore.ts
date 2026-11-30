import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  BillingSource,
  isEntitlementActive,
  PAYWALL_ENABLED,
  VipEntitlement,
  VipPlan,
  VipStatus,
} from '../utils/premium';
import { secureStorageAdapter } from '../utils/secureStorageAdapter';

interface SubscriptionState extends VipEntitlement {
  /** Derived active VIP flag (true when entitlement is currently valid). */
  isPremium: boolean;
  /** Runtime-only: true while purchasing / restoring / verifying with Store. */
  isSyncing: boolean;
  /**
   * Phase 1 preview switch (ignored once `PAYWALL_ENABLED = true`): lets the
   * owner test the 1-hour daily limit, 5-minute warning, and 4-tier Paywall
   * live on a physical device before connecting Google Play Billing.
   */
  sandboxEnforcePaywall: boolean;

  setPremium: (isPremium: boolean) => void;
  applyEntitlement: (entitlement: VipEntitlement, nowMs?: number) => void;
  revalidateEntitlement: (nowMs?: number) => void;
  resetToFree: () => void;
  setSyncing: (isSyncing: boolean) => void;
  setSandboxEnforcePaywall: (enabled: boolean) => void;
}

const FREE_ENTITLEMENT: VipEntitlement = {
  plan: 'free',
  status: 'none',
  source: 'none',
  expiresAt: null,
  lastVerifiedAt: null,
};

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      ...FREE_ENTITLEMENT,
      isPremium: false,
      isSyncing: false,
      sandboxEnforcePaywall: false,

      setPremium: (isPremium) => {
        if (!isPremium) {
          set({ ...FREE_ENTITLEMENT, isPremium: false });
          return;
        }
        const now = Date.now();
        const next: VipEntitlement = {
          plan: 'lifetime',
          status: 'active',
          source: 'sandbox',
          expiresAt: null,
          lastVerifiedAt: now,
        };
        set({ ...next, isPremium: true });
      },

      applyEntitlement: (entitlement, nowMs = Date.now()) => {
        const active = isEntitlementActive(entitlement, nowMs);
        const normalizedStatus: VipStatus =
          !active &&
          entitlement.plan !== 'free' &&
          entitlement.plan !== 'lifetime' &&
          entitlement.status === 'active'
            ? 'expired'
            : entitlement.status;

        set({
          plan: entitlement.plan,
          status: normalizedStatus,
          source: entitlement.source,
          expiresAt: entitlement.expiresAt,
          lastVerifiedAt: entitlement.lastVerifiedAt,
          isPremium: active,
        });
      },

      revalidateEntitlement: (nowMs = Date.now()) => {
        const current = get();
        const entitlement: VipEntitlement = {
          plan: current.plan,
          status: current.status,
          source: current.source,
          expiresAt: current.expiresAt,
          lastVerifiedAt: current.lastVerifiedAt,
        };
        const active = isEntitlementActive(entitlement, nowMs);
        if (active !== current.isPremium) {
          set({
            isPremium: active,
            status:
              !active &&
              current.plan !== 'free' &&
              current.plan !== 'lifetime' &&
              current.status === 'active'
                ? 'expired'
                : current.status,
          });
        }
      },

      resetToFree: () => set({ ...FREE_ENTITLEMENT, isPremium: false }),

      setSyncing: (isSyncing) => set({ isSyncing }),

      setSandboxEnforcePaywall: (sandboxEnforcePaywall) => {
        if (PAYWALL_ENABLED) return;
        set({ sandboxEnforcePaywall });
      },
    }),
    {
      name: 'paivate-subscription-v1',
      storage: createJSONStorage(() => secureStorageAdapter),
      partialize: (state) => ({
        plan: state.plan as VipPlan,
        status: state.status as VipStatus,
        source: state.source as BillingSource,
        expiresAt: state.expiresAt,
        lastVerifiedAt: state.lastVerifiedAt,
        isPremium: state.isPremium,
        sandboxEnforcePaywall: state.sandboxEnforcePaywall,
      }),
      onRehydrateStorage: () => (state) => {
        state?.revalidateEntitlement(Date.now());
      },
    }
  )
);
