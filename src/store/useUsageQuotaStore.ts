import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  advanceDailyQuota,
  createInitialQuotaState,
  DailyQuotaState,
} from '../utils/dailyQuota';
import { secureStorageAdapter } from '../utils/secureStorageAdapter';

interface UsageQuotaStoreState extends DailyQuotaState {
  tickUsage: (
    elapsedSeconds: number,
    deviceNowMs?: number,
    authoritativeServerNowMs?: number | null
  ) => void;
  syncServerClock: (serverNowMs: number) => void;
  markWarningShown: () => void;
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
