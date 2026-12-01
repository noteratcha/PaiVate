import type { AppCategory, AppCategoryFilter, SpeedDialItem } from '../types';

export const CORE_APP_CATEGORIES: readonly AppCategory[] = [
  'maps',
  'video',
  'streaming',
  'social',
];

export const ALL_APP_CATEGORIES: readonly AppCategory[] = [
  'maps',
  'video',
  'streaming',
  'social',
  'other',
];

const MAPS_URL_PATTERN =
  /^paivate:\/\/(launch-gac-split|gac|aion)|^https?:\/\/((www|m|maps)\.)?google\.[a-z.]+\/maps(\/|\?|$)|^https?:\/\/maps\.google\.[a-z.]+(\/|\?|$)|^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)\/|(^|\.)waze\.com$|(^|\.)maps\.apple\.com$|(^|\.)openstreetmap\.org$|(^|\.)here\.com$|(^|\.)(gac-international\.com|aionauto\.com|aionv\.app)$/i;

const VIDEO_MUSIC_HOST_PATTERN =
  /(^|\.)(youtube\.com|youtu\.be|spotify\.com|tiktok\.com|soundcloud\.com|joox\.com|twitch\.tv|vimeo\.com)$/i;

const STREAMING_HOST_PATTERN =
  /(^|\.)(netflix\.com|iq\.com|iqiyi\.com|viu\.com|wetv\.vip|hbomax\.com|max\.com|disneyplus\.com|hotstar\.com|bilibili\.tv|bilibili\.com|primevideo\.com|trueid\.net|monomax\.me|ch3plus\.com|bugaboo\.tv|oned\.net)$/i;

const SOCIAL_SEARCH_HOST_PATTERN =
  /(^|\.)(google\.[a-z.]+|duckduckgo\.com|bing\.com|yahoo\.com|facebook\.com|fb\.com|instagram\.com|x\.com|twitter\.com|threads\.net|reddit\.com|pantip\.com|line\.me|wikipedia\.org)$/i;

function extractHostname(url: string): string {
  try {
    return new URL(url.trim()).hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return '';
  }
}

/**
 * Automatically infers the best category for any URL when a shortcut has no
 * explicit category set (e.g. migrated shortcuts or newly typed custom URLs).
 */
export function inferAppCategory(url: string): AppCategory {
  const trimmed = url.trim();
  if (!trimmed) return 'other';

  if (MAPS_URL_PATTERN.test(trimmed)) {
    return 'maps';
  }

  const host = extractHostname(trimmed);
  if (!host) return 'other';

  if (MAPS_URL_PATTERN.test(host)) return 'maps';
  if (VIDEO_MUSIC_HOST_PATTERN.test(host)) return 'video';
  if (STREAMING_HOST_PATTERN.test(host)) return 'streaming';
  if (SOCIAL_SEARCH_HOST_PATTERN.test(host)) return 'social';

  return 'other';
}

export function resolveItemCategory(item: {
  url: string;
  category?: AppCategory;
}): AppCategory {
  if (
    item.category === 'maps' ||
    item.category === 'video' ||
    item.category === 'streaming' ||
    item.category === 'social' ||
    item.category === 'other'
  ) {
    return item.category;
  }
  return inferAppCategory(item.url);
}

export function filterSpeedDialByCategory<
  T extends { url: string; category?: AppCategory },
>(items: readonly T[], filter: AppCategoryFilter): T[] {
  if (filter === 'all') {
    return [...items];
  }
  return items.filter((item) => resolveItemCategory(item) === filter);
}

/**
 * Curated default web apps organized across the 4 primary categories:
 * - Maps & Travel (`maps`)
 * - Music & Video (`video`)
 * - Movies & Series (`streaming`)
 * - Social & Search (`social`)
 *
 * Essential driving/entertainment apps are ordered first so the "All" view and
 * iOS CarPlay top-12 sync remain immediately useful.
 */
export const DEFAULT_CATEGORIZED_SPEED_DIAL: SpeedDialItem[] = [
  // Essential top row (Maps/Car + Music/Video + Search)
  { id: 'sd_googlemaps', title: 'Google Maps', url: 'https://www.google.com/maps', category: 'maps' },
  { id: 'sd_gac', title: 'GAC (2 จอ)', url: 'paivate://launch-gac-split', category: 'maps' },
  { id: 'sd_youtube', title: 'YouTube', url: 'https://m.youtube.com', category: 'video' },
  { id: 'sd_ytmusic', title: 'YT Music', url: 'https://music.youtube.com', category: 'video' },
  { id: 'sd_google', title: 'Google', url: 'https://www.google.com', category: 'social' },

  // Movies & Series (Streaming)
  { id: 'sd_netflix', title: 'Netflix', url: 'https://www.netflix.com', category: 'streaming' },
  { id: 'sd_iqiyi', title: 'iQIYI', url: 'https://www.iq.com', category: 'streaming' },
  { id: 'sd_viu', title: 'Viu', url: 'https://www.viu.com', category: 'streaming' },
  { id: 'sd_wetv', title: 'WeTV', url: 'https://wetv.vip', category: 'streaming' },
  { id: 'sd_hbomax', title: 'HBO Max', url: 'https://www.max.com', category: 'streaming' },
  { id: 'sd_disneyplus', title: 'Disney+', url: 'https://www.disneyplus.com', category: 'streaming' },
  { id: 'sd_bilibili', title: 'Bilibili', url: 'https://www.bilibili.tv', category: 'streaming' },

  // Music & Video (continued)
  { id: 'sd_spotify', title: 'Spotify', url: 'https://open.spotify.com', category: 'video' },
  { id: 'sd_tiktok', title: 'TikTok', url: 'https://www.tiktok.com', category: 'video' },

  // Maps & Travel (continued)
  { id: 'sd_waze', title: 'Waze', url: 'https://www.waze.com/live-map', category: 'maps' },

  // Social & Search (continued)
  { id: 'sd_duckduckgo', title: 'DuckDuckGo', url: 'https://duckduckgo.com', category: 'social' },
  { id: 'sd_facebook', title: 'Facebook', url: 'https://m.facebook.com', category: 'social' },
  { id: 'sd_instagram', title: 'Instagram', url: 'https://www.instagram.com', category: 'social' },
  { id: 'sd_x', title: 'X', url: 'https://x.com', category: 'social' },
];

function normalizeShortcutKey(url: string): string {
  const trimmed = url.trim().toLowerCase();
  if (/^paivate:\/\/(launch-gac-split|gac|aion)/i.test(trimmed)) {
    return 'gac-split';
  }
  if (MAPS_URL_PATTERN.test(trimmed) && trimmed.includes('google')) {
    return 'google-maps';
  }
  const host = extractHostname(trimmed);
  if (host === 'hbomax.com' || host === 'max.com') return 'hbomax';
  return host || trimmed;
}

/**
 * Non-destructively upgrades an existing persisted Speed Dial array to v2:
 * 1. Tags every existing item with its inferred/preserved `category`.
 * 2. Appends any newly introduced default apps whose domain isn't already present.
 */
export function upgradeSpeedDialToCategorized(
  existing: readonly SpeedDialItem[] | undefined
): SpeedDialItem[] {
  if (!Array.isArray(existing) || existing.length === 0) {
    return [...DEFAULT_CATEGORIZED_SPEED_DIAL];
  }

  const upgraded: SpeedDialItem[] = existing.map((item) => ({
    ...item,
    faviconUrl: undefined,
    category: resolveItemCategory(item),
  }));

  const seenKeys = new Set(upgraded.map((item) => normalizeShortcutKey(item.url)));

  for (const preset of DEFAULT_CATEGORIZED_SPEED_DIAL) {
    const key = normalizeShortcutKey(preset.url);
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      upgraded.push({ ...preset });
    }
  }

  return upgraded;
}
