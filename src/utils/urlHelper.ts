import type { SearchEngine } from '../types';

const PROTOCOL_REGEX = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//;
const DOMAIN_LIKE_REGEX =
  /^(localhost(:\d+)?|(\d{1,3}\.){3}\d{1,3}(:\d+)?|([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,})(\/.*)?$/;

const EXTERNAL_SCHEMES = [
  'tel:',
  'mailto:',
  'sms:',
  'line://',
  'facetime:',
  'facetime-audio:',
  'itms-apps:',
  'itms-appss:',
  'maps:',
  'geo:',
  'whatsapp:',
  'tg:',
  'fb:',
  'instagram:',
  'intent:',
];

const DOWNLOAD_EXTENSIONS = [
  '.pdf',
  '.zip',
  '.rar',
  '.7z',
  '.tar',
  '.gz',
  '.dmg',
  '.pkg',
  '.apk',
  '.ipa',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
  '.csv',
  '.mp3',
  '.mp4',
  '.mov',
  '.epub',
];

export function buildSearchUrl(query: string, engine: SearchEngine): string {
  const encoded = encodeURIComponent(query.trim());
  if (engine === 'duckduckgo') {
    return `https://duckduckgo.com/?q=${encoded}`;
  }
  return `https://www.google.com/search?q=${encoded}`;
}

export function resolveInputToUrl(
  rawInput: string,
  searchEngine: SearchEngine
): string {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return '';
  }

  // Already has http:// or https:// or custom scheme
  if (PROTOCOL_REGEX.test(trimmed)) {
    return trimmed;
  }

  // No whitespace and looks like a valid domain / IP / localhost
  if (!/\s/.test(trimmed) && DOMAIN_LIKE_REGEX.test(trimmed)) {
    return `https://${trimmed}`;
  }

  return buildSearchUrl(trimmed, searchEngine);
}

export function isSecureUrl(url: string): boolean {
  return url.toLowerCase().startsWith('https://');
}

export function getDisplayHost(url: string): string {
  if (!url) {
    return '';
  }
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/**
 * Privacy-first favicon policy: PaiVate NEVER transmits visited hostnames to
 * third-party favicon services (such as Google's s2/favicons API) in either
 * Normal or Private mode. UI components render instant local badges via
 * `<SiteIcon />` (`src/utils/siteIcon.ts`) with zero off-device leakage.
 */
export function getFaviconUrl(_url: string): string | undefined {
  return undefined;
}

export function isExternalScheme(url: string): boolean {
  const lower = url.toLowerCase();
  if (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('about:') ||
    lower.startsWith('data:') ||
    lower.startsWith('blob:') ||
    lower.startsWith('javascript:')
  ) {
    return false;
  }
  return EXTERNAL_SCHEMES.some((scheme) => lower.startsWith(scheme)) ||
    /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(lower);
}

export function isDownloadableUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const pathname = parsed.pathname.toLowerCase();
    return DOWNLOAD_EXTENSIONS.some((ext) => pathname.endsWith(ext));
  } catch {
    return false;
  }
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * YouTube hosts. PaiVate must not block YouTube's ads, force its sound on or
 * keep it playing in the background (YouTube Terms of Service / Google Play
 * Device and Network Abuse policy, owner decision 2026-12-03).
 */
const YOUTUBE_HOST_PATTERN =
  /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/i;

export function isYouTubeUrl(url: string): boolean {
  try {
    return YOUTUBE_HOST_PATTERN.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

/**
 * First statement for injected page scripts: stop on YouTube pages.
 * (Inside a TS template literal write `\\.` so the page gets `\.` — BUG-010.)
 */
export const SKIP_ON_YOUTUBE_JS = `if (/(^|\\.)(youtube\\.com|youtu\\.be|youtube-nocookie\\.com)$/i.test(location.hostname)) return;`;

/** Home-page shortcut that opens the Chrome app instead of a web page. */
export const CHROME_SHORTCUT_URL = 'paivate://open-chrome';

export function isChromeShortcutUrl(url: string): boolean {
  return url.trim().toLowerCase() === CHROME_SHORTCUT_URL;
}
