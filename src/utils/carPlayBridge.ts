import type { AppLanguage, Bookmark, SpeedDialItem } from '../types';

export interface CarPlayLinkPayload {
  id: string;
  title: string;
  url: string;
}

export interface CarPlaySyncPayload {
  language: AppLanguage;
  splitViewEnabled: boolean;
  adBlockerEnabled: boolean;
  speedDial: CarPlayLinkPayload[];
  bookmarks: CarPlayLinkPayload[];
}

export type CarPlayDeepLinkAction =
  | { type: 'open_url'; url: string }
  | { type: 'toggle_split' };

const MAX_CARPLAY_ITEMS = 12;

function isHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Builds the safe, non-private JSON payload synced to the native iOS CarPlay
 * scene (via UserDefaults). Private tabs and browsing history are NEVER included.
 */
export function buildCarPlaySyncPayload(input: {
  language: AppLanguage;
  splitViewEnabled: boolean;
  adBlockerEnabled: boolean;
  speedDial: readonly SpeedDialItem[];
  bookmarks: readonly Bookmark[];
}): CarPlaySyncPayload {
  return {
    language: input.language,
    splitViewEnabled: input.splitViewEnabled,
    adBlockerEnabled: input.adBlockerEnabled,
    speedDial: input.speedDial
      .filter((item) => isHttpUrl(item.url))
      .slice(0, MAX_CARPLAY_ITEMS)
      .map((item) => ({
        id: item.id,
        title: item.title,
        url: item.url,
      })),
    bookmarks: input.bookmarks
      .filter((item) => isHttpUrl(item.url))
      .slice(0, MAX_CARPLAY_ITEMS)
      .map((item) => ({
        id: item.id,
        title: item.title,
        url: item.url,
      })),
  };
}

/**
 * Parses `paivate://` deep links triggered by CarPlay quick actions or shortcuts.
 * Only permits `http://` and `https://` destinations to prevent scheme abuse.
 */
export function parseCarPlayDeepLink(rawUrl: string): CarPlayDeepLinkAction | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'paivate:') return null;

    if (parsed.hostname === 'open') {
      const target = parsed.searchParams.get('url')?.trim() ?? '';
      if (!isHttpUrl(target)) return null;
      return { type: 'open_url', url: target };
    }

    if (parsed.hostname === 'action') {
      const name = parsed.searchParams.get('name');
      if (name === 'toggle_split') {
        return { type: 'toggle_split' };
      }
    }

    return null;
  } catch {
    return null;
  }
}
