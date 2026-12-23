import type { NowPlayingInfo, RecentMediaItem } from './nowPlaying';

/**
 * What the native Android media session (Android Auto, lock screen,
 * Bluetooth) is allowed to know. Pure mapping, unit-tested in Node.
 *
 * Privacy: a Private player is never exported, and `recent` never contains
 * Private items. Items carry an opaque id, not the page address.
 */
export interface SessionTrack {
  id: string;
  /** Same id as this page's entry in `recent`. */
  pageId: string;
  title: string;
  artist: string;
  artworkUrl: string;
  isPlaying: boolean;
  durationSec: number;
  positionSec: number;
  canNext: boolean;
  canPrevious: boolean;
}

export interface SessionRecentItem {
  id: string;
  title: string;
  artist: string;
}

export interface SessionSnapshot {
  track: SessionTrack | null;
  recent: SessionRecentItem[];
}

/** Stable short id for one title on one page. */
export function mediaItemId(item: { title: string; pageUrl: string }): string {
  const key = `${item.pageUrl.split('#')[0].replace(/\/+$/, '')}|${item.title}`;
  let a = 5381;
  let b = 52711;
  for (let i = 0; i < key.length; i++) {
    const c = key.charCodeAt(i);
    a = (Math.imul(a, 33) ^ c) >>> 0;
    b = (Math.imul(b, 31) + c) >>> 0;
  }
  return `m${a.toString(36)}${b.toString(36)}`;
}

/** `recent` holds one entry per page, so its id does not depend on the title. */
export function recentItemId(item: { pageUrl: string }): string {
  return mediaItemId({ title: '', pageUrl: item.pageUrl });
}

export function buildSessionSnapshot(
  current: NowPlayingInfo | null,
  recent: readonly RecentMediaItem[],
  enabled: boolean
): SessionSnapshot {
  if (!enabled) return { track: null, recent: [] };
  return {
    track:
      current && !current.isPrivate
        ? {
            id: mediaItemId(current),
            pageId: recentItemId(current),
            title: current.title,
            artist: current.artist,
            artworkUrl: current.artworkUrl,
            isPlaying: current.isPlaying,
            durationSec: current.durationSec,
            positionSec: current.positionSec,
            canNext: current.canNext,
            canPrevious: current.canPrevious,
          }
        : null,
    recent: recent.map((item) => ({
      id: recentItemId(item),
      title: item.title,
      artist: item.artist,
    })),
  };
}

export function findRecentById(
  recent: readonly RecentMediaItem[],
  id: string
): RecentMediaItem | null {
  return recent.find((item) => recentItemId(item) === id) ?? null;
}

/** React Native `nativeID` of a tab's WebView, so native code can find it. */
export function webViewNativeId(tabId: string): string {
  return `pv-web-${tabId}`;
}

/**
 * Evaluated once a second after a page is opened from the car, until it
 * returns true: starts the page's first player as soon as it exists.
 * `__pvLeaving` marks the page being left.
 */
export const PLAY_WHEN_READY_JS = `(function () {
  if (window.__pvLeaving || document.readyState === 'loading') return false;
  if (!window.__pvMediaCommand) return false;
  var els = document.querySelectorAll('video, audio');
  if (!els.length) return false;
  for (var i = 0; i < els.length; i++) { if (!els[i].paused) return true; }
  window.__pvMediaCommand('play');
  return false;
})()`;
