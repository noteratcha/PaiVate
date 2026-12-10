import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  BillingSource,
  isEntitlementActive,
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

  applyEntitlement: (entitlement: VipEntitlement, nowMs?: number) => void;
  revalidateEntitlement: (nowMs?: number) => void;
  resetToFree: () => void;
  setSyncing: (isSyncing: boolean) => void;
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
      }),
      onRehydrateStorage: () => (state) => {
        state?.revalidateEntitlement(Date.now());
      },
    }
  )
);
