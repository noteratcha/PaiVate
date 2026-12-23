/**
 * Shared "now playing" logic layer (car platform plan, Phase 2).
 *
 * Pure TypeScript — no React, no React Native, no imports — so the phone UI,
 * a future CarPlay bridge (Phase 3) and a future Android Auto media session
 * (Phase 4) can all read the same state, and the Node test runner can load
 * this file directly.
 *
 * Data flow:
 *   WebView page  --MEDIA_SESSION_BRIDGE_JS-->  postMessage PV_MEDIA_STATE
 *   BrowserView   --parseMediaStateMessage-->   MediaStatePayload
 *   store         --reduceMediaState-->         NowPlayingState
 *   commands      --buildMediaCommandJS-->      injectJavaScript into the
 *                                               WebView that is playing
 *
 * Privacy: Private tabs may become `current` (memory only, shown only in
 * Private mode) but are NEVER added to `recent`. Nothing here is persisted.
 */

export type MediaCommand = 'play' | 'pause' | 'toggle' | 'next' | 'previous';

export const MEDIA_COMMANDS: readonly MediaCommand[] = [
  'play',
  'pause',
  'toggle',
  'next',
  'previous',
];

/** What a page reports about its main media element. */
export interface MediaStatePayload {
  hasMedia: boolean;
  isPlaying: boolean;
  title: string;
  artist: string;
  album: string;
  /** http(s) only; empty when the page gave none. Not shown in the phone UI. */
  artworkUrl: string;
  durationSec: number;
  positionSec: number;
  canNext: boolean;
  canPrevious: boolean;
  /**
   * The page's own address. The tab's address is stale while the app is in
   * the background (React Native holds back navigation events, BUG-045).
   */
  pageUrl: string;
}

/** Identity of the tab whose WebView reported the state (see BUG-014). */
export interface MediaSource {
  tabId: string;
  isPrivate: boolean;
}

export interface NowPlayingInfo extends MediaStatePayload {
  tabId: string;
  isPrivate: boolean;
  /** Epoch ms of the last report. */
  updatedAt: number;
}

export interface RecentMediaItem {
  title: string;
  artist: string;
  artworkUrl: string;
  pageUrl: string;
  playedAt: number;
}

export interface NowPlayingState {
  current: NowPlayingInfo | null;
  recent: RecentMediaItem[];
}

export const MAX_RECENT_MEDIA = 20;
const MAX_TEXT_LENGTH = 200;
const MAX_URL_LENGTH = 2048;

export const EMPTY_NOW_PLAYING: NowPlayingState = { current: null, recent: [] };

function cleanText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT_LENGTH);
}

function cleanSeconds(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return 0;
  return Math.round(value);
}

/** Only plain http(s) addresses; data: / blob: / javascript: are dropped. */
function cleanHttpUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const url = value.trim();
  if (url.length > MAX_URL_LENGTH) return '';
  return /^https?:\/\//i.test(url) ? url : '';
}

/** Validates a WebView message; returns null for anything else. */
export function parseMediaStateMessage(data: unknown): MediaStatePayload | null {
  if (typeof data !== 'object' || data === null) return null;
  const c = data as Record<string, unknown>;
  if (c.type !== 'PV_MEDIA_STATE') return null;
  if (typeof c.hasMedia !== 'boolean' || typeof c.isPlaying !== 'boolean') {
    return null;
  }
  return {
    hasMedia: c.hasMedia,
    isPlaying: c.hasMedia && c.isPlaying,
    title: cleanText(c.title),
    artist: cleanText(c.artist),
    album: cleanText(c.album),
    artworkUrl: cleanHttpUrl(c.artwork),
    durationSec: cleanSeconds(c.duration),
    positionSec: cleanSeconds(c.position),
    canNext: c.canNext === true,
    canPrevious: c.canPrevious === true,
    pageUrl: cleanHttpUrl(c.pageUrl),
  };
}

/** Same page regardless of #fragment / trailing slash. */
export function toMediaPageKey(url: string): string {
  return url.split('#')[0].replace(/\/+$/, '');
}

/**
 * Moves the page to the top of `recent` (capped). One entry per page, with
 * the latest title: picking an entry can only reopen the page, not a given
 * song of a playlist that lives on one address.
 */
export function addRecentMedia(
  recent: RecentMediaItem[],
  info: NowPlayingInfo,
  now: number,
  max: number = MAX_RECENT_MEDIA
): RecentMediaItem[] {
  if (info.isPrivate || !info.title || !info.pageUrl) return recent;
  const key = toMediaPageKey(info.pageUrl);
  const top = recent[0];
  if (
    top &&
    toMediaPageKey(top.pageUrl) === key &&
    top.title === info.title &&
    top.artist === info.artist
  ) {
    return recent;
  }
  const item: RecentMediaItem = {
    title: info.title,
    artist: info.artist,
    artworkUrl: info.artworkUrl,
    pageUrl: info.pageUrl,
    playedAt: now,
  };
  return [item, ...recent.filter((r) => toMediaPageKey(r.pageUrl) !== key)].slice(0, max);
}

/**
 * Applies one report from a tab.
 * - `null` / no media: clears `current` only if it belongs to that tab.
 * - playing: that tab becomes `current` (the most recent player wins).
 * - paused: updates `current` only if it already belongs to that tab, so a
 *   paused video in another tab never takes over the card.
 */
export function reduceMediaState(
  state: NowPlayingState,
  source: MediaSource,
  payload: MediaStatePayload | null,
  pageUrl: string,
  now: number
): NowPlayingState {
  const ownsCurrent = state.current?.tabId === source.tabId;

  if (!payload || !payload.hasMedia) {
    return ownsCurrent ? { ...state, current: null } : state;
  }
  if (!payload.isPlaying && !ownsCurrent) return state;

  const info: NowPlayingInfo = {
    ...payload,
    tabId: source.tabId,
    isPrivate: source.isPrivate,
    pageUrl: payload.pageUrl || pageUrl,
    updatedAt: now,
  };
  const recent = payload.isPlaying
    ? addRecentMedia(state.recent, info, now)
    : state.recent;
  return { current: info, recent };
}

/** Drops `current` when its tab's WebView no longer exists. */
export function pruneNowPlayingTabs(
  state: NowPlayingState,
  aliveTabIds: readonly string[]
): NowPlayingState {
  if (!state.current || aliveTabIds.includes(state.current.tabId)) return state;
  return { ...state, current: null };
}

/** Quick Burn: forget a Private player (recent never holds Private items). */
export function clearPrivateNowPlaying(state: NowPlayingState): NowPlayingState {
  if (!state.current?.isPrivate) return state;
  return { ...state, current: null };
}

/** JS to run in the playing WebView. Unknown commands become a no-op. */
export function buildMediaCommandJS(command: MediaCommand): string {
  const safe = MEDIA_COMMANDS.includes(command) ? command : null;
  if (!safe) return 'true;';
  return `(function () { if (window.__pvMediaCommand) window.__pvMediaCommand('${safe}'); })(); true;`;
}

/** Asks the page to report its current media state right away. */
export const MEDIA_REPORT_NOW_JS =
  '(function () { if (window.__pvMediaReport) window.__pvMediaReport(); })(); true;';

// Same YouTube guard as mediaHelper / adBlockRules (owner decision
// 2026-12-03: no PaiVate scripts on YouTube pages). Kept local so this file
// has no imports.
const SKIP_ON_YOUTUBE_JS = `if (/(^|\\.)(youtube\\.com|youtu\\.be|youtube-nocookie\\.com)$/i.test(location.hostname)) return;`;

/**
 * Injected before page scripts (and again after load, guarded) on every page.
 * Read-only observer: never plays, pauses or mutes anything by itself.
 * - Android WebView has no Media Session API, so a minimal stand-in is
 *   provided there (BUG-041); sites then publish track info and next/previous.
 * - Players created outside the page (new Audio()) never send events through
 *   document, so they are picked up when play() is called (BUG-042).
 * - Watches <video>/<audio> events (capture phase) and Media Session metadata.
 * - Remembers the page's own Media Session next/previous handlers so
 *   PaiVate's "next" uses the site's real playlist logic.
 * - Posts PV_MEDIA_STATE when something meaningful changes, plus a position
 *   refresh at most every 5 s while playing.
 * - Exposes window.__pvMediaCommand(cmd) for play / pause / toggle / next /
 *   previous sent by the app (user taps a control).
 */
export const MEDIA_SESSION_BRIDGE_JS = `
(function () {
  ${SKIP_ON_YOUTUBE_JS}
  if (window.__pvMediaBridge) return;
  window.__pvMediaBridge = true;

  var handlers = {};
  var ms = navigator.mediaSession;
  if (!ms) {
    var fakeMetadata = null;
    var fake = {
      playbackState: 'none',
      setActionHandler: function (action, handler) {
        handlers[action] = handler || null;
        schedule();
      },
      setPositionState: function () {}
    };
    Object.defineProperty(fake, 'metadata', {
      get: function () { return fakeMetadata; },
      set: function (value) { fakeMetadata = value || null; schedule(); }
    });
    try {
      Object.defineProperty(navigator, 'mediaSession', { value: fake, configurable: true });
      ms = fake;
      if (typeof window.MediaMetadata !== 'function') {
        window.MediaMetadata = function (init) {
          init = init || {};
          this.title = init.title || '';
          this.artist = init.artist || '';
          this.album = init.album || '';
          this.artwork = init.artwork || [];
        };
      }
    } catch (e) {}
  } else if ( typeof ms.setActionHandler === 'function') {
    var originalSet = ms.setActionHandler.bind(ms);
    try {
      ms.setActionHandler = function (action, handler) {
        handlers[action] = handler || null;
        try { return originalSet(action, handler); } catch (e) {}
      };
    } catch (e) {}
  }

  var lastEl = null;
  var lastKey = '';
  var lastSentAt = 0;
  var timer = null;

  // Players that were not in the page when play() was called.
  var detached = [];
  function isDetachedPlayer(el) {
    if (el.isConnected || !(el.currentSrc || el.src || el.srcObject)) return false;
    // Skip notification beeps and click sounds.
    return !(el.duration > 0 && el.duration < 5);
  }
  function mediaEls() {
    return detached.filter(isDetachedPlayer).concat(
      Array.prototype.slice.call(document.querySelectorAll('video, audio')));
  }
  function pick() {
    var els = mediaEls();
    for (var i = 0; i < els.length; i++) {
      if (!els[i].paused && !els[i].ended) return els[i];
    }
    if (lastEl && (lastEl.isConnected || els.indexOf(lastEl) !== -1)) return lastEl;
    return null;
  }
  function num(v) {
    return (typeof v === 'number' && isFinite(v) && v >= 0) ? v : 0;
  }
  function artworkOf(md) {
    if (!md || !md.artwork || !md.artwork.length) return '';
    var best = md.artwork[md.artwork.length - 1];
    return best && best.src ? String(best.src) : '';
  }
  function report(force) {
    var el = pick();
    var md = ms && ms.metadata ? ms.metadata : null;
    var state = {
      type: 'PV_MEDIA_STATE',
      hasMedia: !!el,
      isPlaying: !!(el && !el.paused && !el.ended),
      title: (md && md.title) || document.title || '',
      artist: (md && md.artist) || '',
      album: (md && md.album) || '',
      artwork: artworkOf(md),
      duration: el ? num(el.duration) : 0,
      position: el ? num(el.currentTime) : 0,
      canNext: !!handlers.nexttrack,
      canPrevious: !!handlers.previoustrack,
      pageUrl: String(location.href || '')
    };
    var key = [state.pageUrl, state.hasMedia, state.isPlaying, state.title, state.artist,
      state.album, state.artwork, Math.round(state.duration),
      state.canNext, state.canPrevious].join('|');
    var now = Date.now();
    if (!force && key === lastKey && (!state.isPlaying || now - lastSentAt < 5000)) return;
    lastKey = key;
    lastSentAt = now;
    try { window.ReactNativeWebView.postMessage(JSON.stringify(state)); } catch (e) {}
  }
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; report(false); }, 250);
  }
  function onMediaEvent(e) {
    var t = e.target;
    if (!t || (t.tagName !== 'VIDEO' && t.tagName !== 'AUDIO')) return;
    if (e.type === 'play' || e.type === 'playing') lastEl = t;
    schedule();
  }
  var MEDIA_EVENTS = ['play', 'playing', 'pause', 'ended', 'emptied',
    'loadedmetadata', 'durationchange', 'timeupdate'];
  MEDIA_EVENTS.forEach(function (name) {
    document.addEventListener(name, onMediaEvent, true);
  });
  function trackDetached(el) {
    if (el.isConnected || detached.indexOf(el) !== -1) return;
    // Keep the list short so finished players can be freed.
    if (detached.length >= 8) {
      detached = detached.filter(function (d) { return !d.paused || d === lastEl; });
    }
    detached.push(el);
    if (el.__pvMediaTracked) return;
    el.__pvMediaTracked = true;
    MEDIA_EVENTS.forEach(function (name) { el.addEventListener(name, onMediaEvent); });
  }
  var MP = window.HTMLMediaElement && window.HTMLMediaElement.prototype;
  if (MP && typeof MP.play === 'function') {
    var originalPlay = MP.play;
    MP.play = function () {
      try { trackDetached(this); } catch (e) {}
      return originalPlay.apply(this, arguments);
    };
  }

  window.__pvMediaReport = function () { report(true); };
  window.__pvMediaCommand = function (cmd) {
    var el = pick() || mediaEls()[0] || null;
    try {
      if (cmd === 'next') {
        if (handlers.nexttrack) handlers.nexttrack({ action: 'nexttrack' });
      } else if (cmd === 'previous') {
        if (handlers.previoustrack) handlers.previoustrack({ action: 'previoustrack' });
        else if (el) el.currentTime = 0;
      } else if (el) {
        if (cmd === 'play' || (cmd === 'toggle' && el.paused)) {
          var p = el.play();
          if (p && p.catch) p.catch(function () {});
        } else if (cmd === 'pause' || cmd === 'toggle') {
          el.pause();
        }
      }
    } catch (e) {}
    setTimeout(function () { report(true); }, 300);
  };
})();
true;
`;
