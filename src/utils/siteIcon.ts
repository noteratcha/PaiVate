export interface SiteIconMeta {
  /** Always `null`: PaiVate ships no third-party brand logos (see below). */
  brandId: string | null;
  /** Always `null`: no embedded brand SVGs. Kept for API compatibility. */
  svgXml: string | null;
  /** 1-character monogram (first letter of the title or host). */
  label: string;
  /** Monogram background colour (neutral palette, never a brand colour). */
  bgColor: string;
  /** Monogram text colour. */
  textColor: string;
  /** Kept for API compatibility (Maps support was removed). */
  isMaps: boolean;
}

/**
 * Google Play Impersonation / Intellectual Property policies (owner decision
 * 2026-12-03): shortcut icons must not reproduce other companies' logos or
 * brand colours. Every site therefore gets the same neutral monogram badge:
 * first letter of the title (or host) on a colour picked from this palette by
 * a hash of the host. Fully offline — no favicon requests (BUG-022).
 */
const MONOGRAM_PALETTE: readonly { bgColor: string; textColor: string }[] = [
  { bgColor: '#16A34A', textColor: '#FFFFFF' },
  { bgColor: '#2563EB', textColor: '#FFFFFF' },
  { bgColor: '#7C3AED', textColor: '#FFFFFF' },
  { bgColor: '#0891B2', textColor: '#FFFFFF' },
  { bgColor: '#D97706', textColor: '#FFFFFF' },
  { bgColor: '#0D9488', textColor: '#FFFFFF' },
  { bgColor: '#4F46E5', textColor: '#FFFFFF' },
  { bgColor: '#475569', textColor: '#FFFFFF' },
];

function extractHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** Neutral monogram badge for any URL (no brand logos, no network). */
export function getSiteIconMeta(url: string, title?: string): SiteIconMeta {
  const host = url.trim() ? extractHost(url.trim()) : '';
  const seed = host || (title ?? '').trim().toLowerCase() || 'paivate';
  const swatch = MONOGRAM_PALETTE[hashString(seed) % MONOGRAM_PALETTE.length];
  const rawChar = (title?.trim() || host || 'P').replace(
    /^[^a-zA-Z0-9฀-๿一-鿿]+/,
    ''
  );
  const label = (rawChar.slice(0, 1) || 'P').toUpperCase();

  return {
    brandId: null,
    svgXml: null,
    label,
    bgColor: swatch.bgColor,
    textColor: swatch.textColor,
    isMaps: false,
  };
}
