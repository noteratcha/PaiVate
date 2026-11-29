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

export function getFaviconUrl(url: string): string | undefined {
  if (!url) {
    return undefined;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return undefined;
    }
    return `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(
      parsed.hostname
    )}`;
  } catch {
    return undefined;
  }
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
