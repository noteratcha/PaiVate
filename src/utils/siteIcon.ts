export interface SiteIconMeta {
  /** Short 1-3 char monogram rendered locally (zero network requests). */
  label: string;
  /** High-contrast background color for the badge. */
  bgColor: string;
  /** Foreground text/icon color for the badge. */
  textColor: string;
  /** True when the URL is Google Maps (allows rendering a map pin glyph). */
  isMaps: boolean;
}

const GOOGLE_MAPS_URL_PATTERN =
  /^https?:\/\/((www|m|maps)\.)?google\.[a-z.]+\/maps(\/|\?|$)|^https?:\/\/maps\.google\.[a-z.]+(\/|\?|$)|^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)\//i;

function extractHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
}

interface BrandRule {
  match: RegExp;
  label: string;
  bgColor: string;
  textColor: string;
}

const KNOWN_BRANDS: readonly BrandRule[] = [
  { match: /^music\.youtube\.com$/i, label: 'YTM', bgColor: '#DC2626', textColor: '#FFFFFF' },
  { match: /(^|\.)youtube\.com$|(^|\.)youtu\.be$/i, label: 'YT', bgColor: '#EF4444', textColor: '#FFFFFF' },
  { match: /(^|\.)spotify\.com$/i, label: 'SP', bgColor: '#16A34A', textColor: '#FFFFFF' },
  { match: /(^|\.)waze\.com$/i, label: 'WZ', bgColor: '#0284C7', textColor: '#FFFFFF' },
  { match: /(^|\.)iq\.com$|(^|\.)iqiyi\.com$/i, label: 'iQ', bgColor: '#00BE06', textColor: '#FFFFFF' },
  { match: /(^|\.)viu\.com$/i, label: 'V', bgColor: '#F59E0B', textColor: '#111827' },
  { match: /(^|\.)hbomax\.com$|(^|\.)max\.com$/i, label: 'MAX', bgColor: '#111827', textColor: '#FFFFFF' },
  { match: /(^|\.)disneyplus\.com$|(^|\.)hotstar\.com$/i, label: 'D+', bgColor: '#1E3A8A', textColor: '#FFFFFF' },
  { match: /(^|\.)bilibili\.tv$|(^|\.)bilibili\.com$/i, label: 'Bi', bgColor: '#00A1D6', textColor: '#FFFFFF' },
  { match: /(^|\.)wetv\.vip$/i, label: 'We', bgColor: '#0284C7', textColor: '#FFFFFF' },
  { match: /(^|\.)netflix\.com$/i, label: 'N', bgColor: '#DC2626', textColor: '#FFFFFF' },
  { match: /(^|\.)google\.[a-z.]+$/i, label: 'G', bgColor: '#2563EB', textColor: '#FFFFFF' },
  { match: /(^|\.)duckduckgo\.com$/i, label: 'D', bgColor: '#EA580C', textColor: '#FFFFFF' },
  { match: /(^|\.)wikipedia\.org$/i, label: 'W', bgColor: '#334155', textColor: '#FFFFFF' },
  { match: /(^|\.)github\.com$/i, label: 'GH', bgColor: '#1E293B', textColor: '#FFFFFF' },
  { match: /(^|\.)facebook\.com$|(^|\.)fb\.com$/i, label: 'f', bgColor: '#1877F2', textColor: '#FFFFFF' },
  { match: /(^|\.)instagram\.com$/i, label: 'IG', bgColor: '#E1306C', textColor: '#FFFFFF' },
  { match: /(^|\.)line\.me$/i, label: 'L', bgColor: '#06C755', textColor: '#FFFFFF' },
  { match: /(^|\.)pantip\.com$/i, label: 'P', bgColor: '#4C1D95', textColor: '#FFFFFF' },
  { match: /(^|\.)tiktok\.com$/i, label: 'TT', bgColor: '#111827', textColor: '#FFFFFF' },
  { match: /(^|\.)x\.com$|(^|\.)twitter\.com$/i, label: 'X', bgColor: '#0F172A', textColor: '#FFFFFF' },
  { match: /(^|\.)shopee\.[a-z.]+$/i, label: 'S', bgColor: '#EE4D2D', textColor: '#FFFFFF' },
  { match: /(^|\.)lazada\.[a-z.]+$/i, label: 'L', bgColor: '#1D4ED8', textColor: '#FFFFFF' },
];

const FALLBACK_PALETTE: readonly { bgColor: string; textColor: string }[] = [
  { bgColor: '#16A34A', textColor: '#FFFFFF' },
  { bgColor: '#2563EB', textColor: '#FFFFFF' },
  { bgColor: '#7C3AED', textColor: '#FFFFFF' },
  { bgColor: '#0891B2', textColor: '#FFFFFF' },
  { bgColor: '#D97706', textColor: '#FFFFFF' },
  { bgColor: '#DB2777', textColor: '#FFFFFF' },
  { bgColor: '#0D9488', textColor: '#FFFFFF' },
  { bgColor: '#4F46E5', textColor: '#FFFFFF' },
];

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Resolves a purely local, offline site badge (monogram + color) from a URL
 * and optional title. Never triggers any external favicon network request so
 * visited domains are never leaked to third-party servers.
 */
export function getSiteIconMeta(url: string, title?: string): SiteIconMeta {
  const trimmedUrl = url.trim();
  if (trimmedUrl && GOOGLE_MAPS_URL_PATTERN.test(trimmedUrl)) {
    return {
      label: 'M',
      bgColor: '#16A34A',
      textColor: '#FFFFFF',
      isMaps: true,
    };
  }

  const host = trimmedUrl ? extractHost(trimmedUrl) : '';
  if (host) {
    const matched = KNOWN_BRANDS.find((rule) => rule.match.test(host));
    if (matched) {
      return {
        label: matched.label,
        bgColor: matched.bgColor,
        textColor: matched.textColor,
        isMaps: false,
      };
    }
  }

  const seed = host || (title ?? '').trim().toLowerCase() || 'paivate';
  const swatch = FALLBACK_PALETTE[hashString(seed) % FALLBACK_PALETTE.length];
  const rawChar = (title?.trim() || host || 'P').replace(/^[^a-zA-Z0-9\u0E00-\u0E7F\u4E00-\u9FFF]+/, '');
  const label = (rawChar.slice(0, 1) || 'P').toUpperCase();

  return {
    label,
    bgColor: swatch.bgColor,
    textColor: swatch.textColor,
    isMaps: false,
  };
}
