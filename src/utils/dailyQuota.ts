/**
 * Pure daily usage quota engine for non-VIP users (1 hour / day).
 *
 * Rules:
 * - Scope: full active app usage (`DAILY_LIMIT_SCOPE = 'app'`).
 * - Limit: 3,600 seconds (60 minutes) per calendar day, resetting at local midnight.
 * - Gentle 5-minute warning before hitting the daily limit.
 * - Anti-tamper Layer 2 (clock rollback guard):
 *   Tracks `highestSeenDateKey` and `highestSeenTimestampMs`. If the user turns
 *   the device clock backward to yesterday, the quota does NOT reset and marks
 *   `clockTampered = true` until time advances legitimately or server time syncs.
 * - Pure TypeScript (no React Native imports) so Node 24 tests run directly.
 */

export type DailyLimitScope = 'app' | 'splitScreen';

export const DAILY_LIMIT_SCOPE: DailyLimitScope = 'app';

/** Free-tier active usage allowance per day: 1 hour (3,600 seconds). */
export const DAILY_FREE_LIMIT_SECONDS = 60 * 60;

/** Show a gentle banner once when 5 minutes (300 seconds) remain. */
export const QUOTA_WARNING_THRESHOLD_SECONDS = 5 * 60;

/** Small tolerance (5 min) for legitimate NTP / timezone micro-adjustments. */
const CLOCK_ROLLBACK_TOLERANCE_MS = 5 * 60 * 1000;

export interface DailyQuotaState {
  /** Calendar date (`YYYY-MM-DD`) this usage counter belongs to. */
  dateKey: string;
  /** Accumulated active foreground seconds used on `dateKey`. */
  usedSeconds: number;
  /** Highest calendar date ever observed (blocks backward date tampering). */
  highestSeenDateKey: string;
  /** Highest epoch ms ever observed (blocks backward clock tampering). */
  highestSeenTimestampMs: number;
  /** True if a backward clock jump was detected; cleared on valid forward sync. */
  clockTampered: boolean;
  /** True once the 5-minute warning banner has been shown for `dateKey`. */
  warningShownForDate: boolean;
}

export function getLocalDateKey(nowMs: number): string {
  const d = new Date(nowMs);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialQuotaState(nowMs: number = Date.now()): DailyQuotaState {
  const dateKey = getLocalDateKey(nowMs);
  return {
    dateKey,
    usedSeconds: 0,
    highestSeenDateKey: dateKey,
    highestSeenTimestampMs: nowMs,
    clockTampered: false,
    warningShownForDate: false,
  };
}

/**
 * Advances active usage by `elapsedSeconds` while enforcing daily midnight reset
 * and backward clock-tamper resistance.
 *
 * When `authoritativeServerNowMs` is provided (e.g. from an HTTP `Date` header),
 * it overrides the untrusted device clock.
 */
export function advanceDailyQuota(
  state: DailyQuotaState,
  elapsedSeconds: number,
  deviceNowMs: number,
  authoritativeServerNowMs?: number | null
): DailyQuotaState {
  const safeDelta =
    Number.isFinite(elapsedSeconds) && elapsedSeconds > 0
      ? Math.min(Math.floor(elapsedSeconds), DAILY_FREE_LIMIT_SECONDS)
      : 0;

  const hasServerTime =
    typeof authoritativeServerNowMs === 'number' &&
    Number.isFinite(authoritativeServerNowMs) &&
    authoritativeServerNowMs > 0;

  const effectiveNowMs = hasServerTime ? authoritativeServerNowMs : deviceNowMs;
  const effectiveDateKey = getLocalDateKey(effectiveNowMs);

  // Detect backward clock rollback when relying on local device clock.
  const rolledBackTime =
    !hasServerTime &&
    effectiveNowMs + CLOCK_ROLLBACK_TOLERANCE_MS < state.highestSeenTimestampMs;
  const rolledBackDate =
    !hasServerTime && effectiveDateKey < state.highestSeenDateKey;

  if (rolledBackTime || rolledBackDate) {
    return {
      ...state,
      usedSeconds: Math.min(
        DAILY_FREE_LIMIT_SECONDS,
        state.usedSeconds + safeDelta
      ),
      clockTampered: true,
    };
  }

  // Legitimate new calendar day (strictly forward from highestSeenDateKey,
  // or confirmed by authoritative server time).
  const isNewDay = hasServerTime
    ? effectiveDateKey !== state.dateKey &&
      effectiveDateKey >= state.highestSeenDateKey
    : effectiveDateKey > state.highestSeenDateKey;

  if (isNewDay) {
    return {
      dateKey: effectiveDateKey,
      usedSeconds: Math.min(DAILY_FREE_LIMIT_SECONDS, safeDelta),
      highestSeenDateKey: effectiveDateKey,
      highestSeenTimestampMs: Math.max(
        state.highestSeenTimestampMs,
        effectiveNowMs
      ),
      clockTampered: false,
      warningShownForDate: false,
    };
  }

  const nextHighestDate =
    effectiveDateKey > state.highestSeenDateKey
      ? effectiveDateKey
      : state.highestSeenDateKey;

  return {
    ...state,
    usedSeconds: Math.min(
      DAILY_FREE_LIMIT_SECONDS,
      state.usedSeconds + safeDelta
    ),
    highestSeenDateKey: nextHighestDate,
    highestSeenTimestampMs: Math.max(
      state.highestSeenTimestampMs,
      effectiveNowMs
    ),
    clockTampered: hasServerTime ? false : state.clockTampered,
  };
}

export function getRemainingSeconds(
  state: DailyQuotaState,
  isPremium: boolean
): number {
  if (isPremium) return Number.POSITIVE_INFINITY;
  return Math.max(0, DAILY_FREE_LIMIT_SECONDS - state.usedSeconds);
}

export function isDailyQuotaExceeded(
  state: DailyQuotaState,
  isPremium: boolean,
  paywallActive: boolean
): boolean {
  if (!paywallActive || isPremium) return false;
  return state.usedSeconds >= DAILY_FREE_LIMIT_SECONDS;
}

export function shouldTriggerFiveMinWarning(
  state: DailyQuotaState,
  isPremium: boolean,
  paywallActive: boolean
): boolean {
  if (!paywallActive || isPremium || state.warningShownForDate) return false;
  const remaining = getRemainingSeconds(state, false);
  return remaining > 0 && remaining <= QUOTA_WARNING_THRESHOLD_SECONDS;
}

export function getMsUntilLocalMidnight(nowMs: number = Date.now()): number {
  const now = new Date(nowMs);
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0
  );
  return Math.max(0, nextMidnight.getTime() - nowMs);
}

export function formatCountdownHMS(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
}

export function formatRemainingQuotaShort(
  remainingSeconds: number,
  lang: 'th' | 'en' | 'zh'
): string {
  if (!Number.isFinite(remainingSeconds)) {
    if (lang === 'th') return 'ไม่จำกัด';
    if (lang === 'zh') return '不限时';
    return 'Unlimited';
  }
  const safe = Math.max(0, Math.ceil(remainingSeconds));
  if (safe === 0) {
    if (lang === 'th') return 'หมดเวลาวันนี้';
    if (lang === 'zh') return '今日已用完';
    return 'Limit reached';
  }
  const mins = Math.ceil(safe / 60);
  if (lang === 'th') return `${mins} นาที`;
  if (lang === 'zh') return `${mins} 分钟`;
  return `${mins}m`;
}

/**
 * Formats remaining quota with a localized "Left / เหลือ / 剩余" prefix ONLY
 * when positive time remains, preventing awkward phrasing like "เหลือ หมดเวลาวันนี้"
 * or "Left Limit reached" once the daily limit reaches 0.
 */
export function formatRemainingQuotaWithPrefix(
  remainingPrefix: string,
  remainingSeconds: number,
  lang: 'th' | 'en' | 'zh'
): string {
  const shortText = formatRemainingQuotaShort(remainingSeconds, lang);
  if (!Number.isFinite(remainingSeconds)) {
    return shortText;
  }
  if (Math.max(0, Math.ceil(remainingSeconds)) === 0) {
    return shortText;
  }
  return `${remainingPrefix} ${shortText}`;
}
