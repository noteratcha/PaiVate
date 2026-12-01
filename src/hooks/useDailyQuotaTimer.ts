import { useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import {
  initializeBilling,
  refreshVipEntitlement,
} from '../services/billingService';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { useUsageQuotaStore } from '../store/useUsageQuotaStore';
import {
  getRemainingSeconds,
  isDailyQuotaExceeded,
  shouldTriggerFiveMinWarning,
} from '../utils/dailyQuota';
import { isPaywallActive } from '../utils/premium';

const TICK_INTERVAL_MS = 5000;

function normalizeAppState(
  state: string | null | undefined
): AppStateStatus {
  if (
    state === 'active' ||
    state === 'background' ||
    state === 'inactive' ||
    state === 'extension' ||
    state === 'unknown'
  ) {
    return state;
  }
  return 'active';
}

interface UseDailyQuotaTimerOptions {
  /** Pause counting while the user is reading Paywall or Settings. */
  paused: boolean;
}

export interface DailyQuotaStatus {
  paywallActive: boolean;
  isPremium: boolean;
  remainingSeconds: number;
  isQuotaLocked: boolean;
  clockTampered: boolean;
  showFiveMinBanner: boolean;
  dismissFiveMinBanner: () => void;
}

/**
 * Tracks active foreground usage time for non-VIP users (1 hour/day limit),
 * pauses automatically in background/Settings/Paywall, syncs authoritative
 * server time on foreground return, and exposes the 5-minute warning & lock state.
 */
export function useDailyQuotaTimer({
  paused,
}: UseDailyQuotaTimerOptions): DailyQuotaStatus {
  const isPremium = useSubscriptionStore((s) => s.isPremium);
  const sandboxEnforcePaywall = useSubscriptionStore(
    (s) => s.sandboxEnforcePaywall
  );
  const dateKey = useUsageQuotaStore((s) => s.dateKey);
  const usedSeconds = useUsageQuotaStore((s) => s.usedSeconds);
  const highestSeenDateKey = useUsageQuotaStore((s) => s.highestSeenDateKey);
  const highestSeenTimestampMs = useUsageQuotaStore(
    (s) => s.highestSeenTimestampMs
  );
  const clockTampered = useUsageQuotaStore((s) => s.clockTampered);
  const warningShownForDate = useUsageQuotaStore((s) => s.warningShownForDate);
  const tickUsage = useUsageQuotaStore((s) => s.tickUsage);
  const markWarningShown = useUsageQuotaStore((s) => s.markWarningShown);

  const [bannerVisible, setBannerVisible] = useState(false);
  const appStateRef = useRef<AppStateStatus>(
    normalizeAppState(AppState.currentState)
  );
  const lastTickAtRef = useRef<number>(Date.now());

  const paywallActive = isPaywallActive(sandboxEnforcePaywall);

  const quotaSnapshot = {
    dateKey,
    usedSeconds,
    highestSeenDateKey,
    highestSeenTimestampMs,
    clockTampered,
    warningShownForDate,
  };

  const remainingSeconds = getRemainingSeconds(quotaSnapshot, isPremium);
  const isQuotaLocked = isDailyQuotaExceeded(
    quotaSnapshot,
    isPremium,
    paywallActive
  );

  // Initialize billing & server clock once on mount.
  useEffect(() => {
    void initializeBilling();
  }, []);

  // Refresh entitlement & server clock whenever app returns to foreground.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextState;

      if (prevState === 'active' && nextState !== 'active') {
        // Flush accumulated active seconds before entering background.
        if (paywallActive && !isPremium && !paused) {
          const deltaSec = Math.floor((Date.now() - lastTickAtRef.current) / 1000);
          if (deltaSec > 0) {
            tickUsage(deltaSec, Date.now());
          }
        }
      } else if (prevState !== 'active' && nextState === 'active') {
        lastTickAtRef.current = Date.now();
        void refreshVipEntitlement();
      }
    });
    return () => subscription.remove();
  }, [isPremium, paused, paywallActive, tickUsage]);

  // Foreground active usage ticker (every 5s to keep battery impact near zero).
  // While LOCKED it keeps running but only checks for a new calendar day
  // (0 seconds counted), otherwise a user locked yesterday stays locked
  // after midnight / on next launch when the server clock is unreachable
  // (BUG-030). The first check runs immediately (cold launch next day).
  useEffect(() => {
    if (!paywallActive || isPremium || paused) return;

    lastTickAtRef.current = Date.now();
    if (isQuotaLocked) tickUsage(0, Date.now());
    const timer = setInterval(() => {
      if (appStateRef.current !== 'active') return;
      const now = Date.now();
      if (isQuotaLocked) {
        lastTickAtRef.current = now;
        tickUsage(0, now);
        return;
      }
      const deltaSec = Math.floor((now - lastTickAtRef.current) / 1000);
      if (deltaSec > 0) {
        lastTickAtRef.current = now;
        tickUsage(deltaSec, now);
      }
    }, TICK_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [isPremium, isQuotaLocked, paused, paywallActive, tickUsage]);

  // Trigger gentle 5-minute warning once per calendar day.
  useEffect(() => {
    if (shouldTriggerFiveMinWarning(quotaSnapshot, isPremium, paywallActive)) {
      markWarningShown();
      setBannerVisible(true);
    }
    if (isPremium || !paywallActive || isQuotaLocked) {
      setBannerVisible(false);
    }
  }, [
    dateKey,
    isPremium,
    isQuotaLocked,
    markWarningShown,
    paywallActive,
    usedSeconds,
    warningShownForDate,
  ]);

  return {
    paywallActive,
    isPremium,
    remainingSeconds,
    isQuotaLocked,
    clockTampered,
    showFiveMinBanner: bannerVisible && !isPremium && !isQuotaLocked && paywallActive,
    dismissFiveMinBanner: () => setBannerVisible(false),
  };
}
