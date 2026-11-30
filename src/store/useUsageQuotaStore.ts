import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  advanceDailyQuota,
  createInitialQuotaState,
  DAILY_FREE_LIMIT_SECONDS,
  DailyQuotaState,
  getLocalDateKey,
} from '../utils/dailyQuota';
import { PAYWALL_ENABLED } from '../utils/premium';
import { secureStorageAdapter } from '../utils/secureStorageAdapter';

interface UsageQuotaStoreState extends DailyQuotaState {
  tickUsage: (
    elapsedSeconds: number,
    deviceNowMs?: number,
    authoritativeServerNowMs?: number | null
  ) => void;
  syncServerClock: (serverNowMs: number) => void;
  markWarningShown: () => void;
  /** Phase 1 preview helpers (strictly disabled once `PAYWALL_ENABLED = true`). */
  simulateRemainingSeconds: (remainingSeconds: number) => void;
  resetQuotaForSandbox: () => void;
}

export const useUsageQuotaStore = create<UsageQuotaStoreState>()(
  persist(
    (set) => ({
      ...createInitialQuotaState(Date.now()),

      tickUsage: (
        elapsedSeconds,
        deviceNowMs = Date.now(),
        authoritativeServerNowMs = null
      ) =>
        set((state) => {
          const next = advanceDailyQuota(
            state,
            elapsedSeconds,
            deviceNowMs,
            authoritativeServerNowMs
          );
          return next;
        }),

      syncServerClock: (serverNowMs) =>
        set((state) => advanceDailyQuota(state, 0, serverNowMs, serverNowMs)),

      markWarningShown: () => set({ warningShownForDate: true }),

      simulateRemainingSeconds: (remainingSeconds) => {
        if (PAYWALL_ENABLED) return;
        const now = Date.now();
        const dateKey = getLocalDateKey(now);
        const clampedRemaining = Math.max(
          0,
          Math.min(DAILY_FREE_LIMIT_SECONDS, Math.floor(remainingSeconds))
        );
        const usedSeconds = DAILY_FREE_LIMIT_SECONDS - clampedRemaining;
        set({
          dateKey,
          usedSeconds,
          highestSeenDateKey: dateKey,
          highestSeenTimestampMs: now,
          clockTampered: false,
          warningShownForDate: clampedRemaining === 0,
        });
      },

      resetQuotaForSandbox: () => {
        if (PAYWALL_ENABLED) return;
        set(createInitialQuotaState(Date.now()));
      },
    }),
    {
      name: 'paivate-quota-v1',
      storage: createJSONStorage(() => secureStorageAdapter),
      partialize: (state) => ({
        dateKey: state.dateKey,
        usedSeconds: state.usedSeconds,
        highestSeenDateKey: state.highestSeenDateKey,
        highestSeenTimestampMs: state.highestSeenTimestampMs,
        clockTampered: state.clockTampered,
        warningShownForDate: state.warningShownForDate,
      }),
    }
  )
);
