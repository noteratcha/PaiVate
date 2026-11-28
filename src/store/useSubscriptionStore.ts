import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface SubscriptionState {
  /**
   * Cached Pro status. When subscriptions launch this must be set from a
   * verified store purchase (StoreKit / Play Billing receipt), never from
   * user input — the cache only avoids a flash of the paywall on startup.
   */
  isPremium: boolean;
  setPremium: (isPremium: boolean) => void;
}

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set) => ({
      isPremium: false,
      setPremium: (isPremium) => set({ isPremium }),
    }),
    {
      name: 'paivate-subscription-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
