export interface SiteIconMeta {
  /** Offline custom vector SVG (64x64) referencing the real site's visual identity. */
  svgXml: string | null;
  /** 1-character monogram fallback when no preset vector matches. */
  label: string;
  /** Monogram background colour. */
  bgColor: string;
  /** Monogram text colour. */
  textColor: string;
  /** Kept for API compatibility. */
  isMaps: boolean;
}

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

interface BrandPreset {
  match: (host: string, url: string) => boolean;
  bgColor: string;
  textColor: string;
  svgXml: string;
}

const GOOGLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#FFFFFF"/>
  <path d="M51.6 32.5c0-1.5-.1-2.9-.4-4.3H32v8.2h11c-.5 2.6-2 4.8-4.2 6.3v5.2h6.8c4-3.7 6-9.1 6-15.4z" fill="#4285F4"/>
  <path d="M32 52.5c5.5 0 10.1-1.8 13.5-4.9l-6.8-5.2c-1.8 1.2-4.2 2-6.7 2-5.2 0-9.6-3.5-11.2-8.2h-7v5.4c3.4 6.7 10.3 10.9 18.2 10.9z" fill="#34A853"/>
  <path d="M20.8 36.2c-.4-1.2-.6-2.5-.6-3.9s.2-2.7.6-3.9V23h-7c-1.4 2.9-2.3 6.1-2.3 9.4s.8 6.5 2.3 9.4l7-5.6z" fill="#FBBC05"/>
  <path d="M32 20.1c3 0 5.7 1 7.8 3l5.8-5.8C42.1 14 37.5 12 32 12c-7.9 0-14.8 4.2-18.2 10.9l7 5.4c1.6-4.7 6-8.2 11.2-8.2z" fill="#EA4335"/>
</svg>`;

const BING_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#F0F9FF"/>
  <path d="M20 12l8.5 3v25.5l13.2-7.6-6.2-2.9-3.5-8.5 17 6v9.8L28.5 52 20 47.2V12z" fill="#008373"/>
  <path d="M28.5 40.5l13.2-7.6L49 27.5v9.8L28.5 52v-11.5z" fill="#0EA5E9"/>
  <path d="M32 21.5l17 6-7.3 5.4-6.2-2.9-3.5-8.5z" fill="#38BDF8"/>
</svg>`;

const CHROME_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#FFFFFF"/>
  <path d="M32 10c9.3 0 17.3 5.8 20.5 14H32c-4.4 0-8 3.6-8 8 0 1.4.4 2.8 1 3.9L14.5 17.8C18.5 13 24.9 10 32 10z" fill="#EA4335"/>
  <path d="M52.5 24c1 2.5 1.5 5.2 1.5 8 0 12.2-9.8 22-22 22h-1.6l9.6-16.6c1.2-1.4 2-3.3 2-5.4 0-4.4-3.6-8-8-8h18.5z" fill="#FBBC05"/>
  <path d="M30.4 54C19 53.2 10 43.6 10 32c0-5.4 2-10.4 5.2-14.2L25 35.9c1.4 2.5 4 4.1 7 4.1 1.4 0 2.7-.4 3.9-1L30.4 54z" fill="#34A853"/>
  <circle cx="32" cy="32" r="10.2" fill="#FFFFFF"/>
  <circle cx="32" cy="32" r="7.8" fill="#1A73E8"/>
</svg>`;

const YOUTUBE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#FF0000"/>
  <path d="M26 21.5c0-1.5 1.6-2.4 2.9-1.6l16.8 10.5c1.2.8 1.2 2.5 0 3.2L28.9 44.1c-1.3.8-2.9-.1-2.9-1.6V21.5z" fill="#FFFFFF"/>
</svg>`;

const TRUEID_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#E31837"/>
  <rect x="11" y="16" width="42" height="32" rx="10" fill="#B91C1C" opacity="0.45"/>
  <path d="M16 24h14v4.5h-4.7V42h-4.6V28.5H16V24z" fill="#FFFFFF"/>
  <rect x="33.5" y="24" width="4.6" height="18" rx="1.5" fill="#FFFFFF"/>
  <path d="M41.5 24h5.6c5.4 0 9 3.6 9 9s-3.6 9-9 9h-5.6V24zm4.6 4.2v9.6h1.3c2.6 0 4.3-1.8 4.3-4.8s-1.7-4.8-4.3-4.8h-1.3z" fill="#FFFFFF"/>
</svg>`;

const CH3PLUS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#FFFFFF"/>
  <rect x="0" y="54" width="21.4" height="10" fill="#22C55E"/>
  <rect x="21.3" y="54" width="21.4" height="10" fill="#2563EB"/>
  <rect x="42.6" y="54" width="21.4" height="10" fill="#EF4444"/>
  <path d="M13.5 17.5c2.4-2.8 6.4-4.5 11-4.5 7.4 0 12.2 3.9 12.2 9.4 0 3.6-2 6.3-5.4 7.5 4.1 1.1 6.5 4.2 6.5 8.5 0 6.3-5.4 10.6-13.5 10.6-5.2 0-9.6-1.9-12.1-5.1l4.4-4.3c1.7 2.2 4.4 3.4 7.5 3.4 4.1 0 6.7-2 6.7-5 0-3-2.5-4.7-7.1-4.7h-2.5v-5.3h2.3c3.9 0 6.2-1.5 6.2-4.4 0-2.6-2.2-4.4-5.7-4.4-2.7 0-5 1.1-6.5 2.9l-4-4.6z" fill="#1E3A8A"/>
  <path d="M46 21h5v7h7v5h-7v7h-5v-7h-7v-5h7v-7z" fill="#EF4444"/>
</svg>`;

const WETV_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#FFFFFF"/>
  <path d="M19 15.5c0-2.4 2.6-3.9 4.7-2.6l25.5 15.8c2 1.2 2 4.1 0 5.3L23.7 49.8c-2.1 1.3-4.7-.2-4.7-2.6V15.5z" fill="#2563EB"/>
  <path d="M19 15.5c0-2.4 2.6-3.9 4.7-2.6l16.2 10L19 36.2V15.5z" fill="#FF7A00"/>
  <path d="M19 31.8l18.5-10.6 11.7 7.5c2 1.2 2 4.1 0 5.3l-11.5 7.1L19 31.8z" fill="#22C55E"/>
  <path d="M27.5 26.2c0-1.1 1.2-1.8 2.1-1.2l9.8 6c.9.6.9 1.9 0 2.4l-9.8 6c-.9.6-2.1-.1-2.1-1.2v-12z" fill="#FFFFFF"/>
</svg>`;

const IQIYI_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#00C83C"/>
  <circle cx="17.5" cy="19.5" r="3.6" fill="#FFFFFF"/>
  <rect x="14.5" y="26.5" width="6" height="20" rx="2.8" fill="#FFFFFF"/>
  <path d="M40 18.5c-8.3 0-14.5 6.2-14.5 14.3S31.7 47 40 47c2.9 0 5.6-.8 7.8-2.2l3.8 3.6 4.1-4.1-3.6-3.5c1.5-2.3 2.4-5 2.4-8 0-8.1-6.2-14.3-14.5-14.3zm0 6c4.8 0 8.2 3.5 8.2 8.3s-3.4 8.3-8.2 8.3-8.2-3.5-8.2-8.3 3.4-8.3 8.2-8.3z" fill="#FFFFFF"/>
</svg>`;

const VIU_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#FACC15"/>
  <path d="M10.5 22h5.7l4.3 14.4L24.8 22h5.6l-7.2 21h-5.4l-7.3-21z" fill="#111827"/>
  <circle cx="34.5" cy="18.5" r="2.8" fill="#111827"/>
  <rect x="32" y="23.5" width="5" height="19.5" rx="2.2" fill="#111827"/>
  <path d="M41.5 23.5h5v11.2c0 2.5 1.3 4 3.4 4s3.4-1.5 3.4-4V23.5h5v11.6c0 5.4-3.3 8.5-8.4 8.5s-8.4-3.1-8.4-8.5V23.5z" fill="#111827"/>
</svg>`;

const TIKTOK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#0B0B0F"/>
  <path d="M35.5 14h5.6c.8 4.4 3.8 7.6 8.4 8.1v5.6c-3.1-.1-5.9-1.1-8.4-2.8v13.5c0 7-5.5 12.2-12.5 12.2-6.7 0-12.1-5.3-12.1-12 0-6.8 5.4-12.2 12.1-12.2 1 0 2 .1 2.9.4v5.9c-.9-.4-1.8-.6-2.9-.6-3.5 0-6.2 2.8-6.2 6.4 0 3.5 2.7 6.3 6.2 6.3 3.7 0 6.9-2.8 6.9-7.1V14z" fill="#25F4EE" transform="translate(-2.2,-1.8)"/>
  <path d="M35.5 14h5.6c.8 4.4 3.8 7.6 8.4 8.1v5.6c-3.1-.1-5.9-1.1-8.4-2.8v13.5c0 7-5.5 12.2-12.5 12.2-6.7 0-12.1-5.3-12.1-12 0-6.8 5.4-12.2 12.1-12.2 1 0 2 .1 2.9.4v5.9c-.9-.4-1.8-.6-2.9-.6-3.5 0-6.2 2.8-6.2 6.4 0 3.5 2.7 6.3 6.2 6.3 3.7 0 6.9-2.8 6.9-7.1V14z" fill="#FE2C55" transform="translate(2.2,1.8)"/>
  <path d="M35.5 14h5.6c.8 4.4 3.8 7.6 8.4 8.1v5.6c-3.1-.1-5.9-1.1-8.4-2.8v13.5c0 7-5.5 12.2-12.5 12.2-6.7 0-12.1-5.3-12.1-12 0-6.8 5.4-12.2 12.1-12.2 1 0 2 .1 2.9.4v5.9c-.9-.4-1.8-.6-2.9-.6-3.5 0-6.2 2.8-6.2 6.4 0 3.5 2.7 6.3 6.2 6.3 3.7 0 6.9-2.8 6.9-7.1V14z" fill="#FFFFFF"/>
</svg>`;

const TWITCH_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#9146FF"/>
  <path d="M17 14l-3.5 8.5v25h9.5v5.5h5.5l5.5-5.5h8.5L51 39V14H17zm29 22.5l-5.5 5.5H31l-5.5 5.5V42h-7V19h27.5v17.5z" fill="#FFFFFF"/>
  <rect x="37" y="24" width="4" height="10" rx="1.2" fill="#FFFFFF"/>
  <rect x="27" y="24" width="4" height="10" rx="1.2" fill="#FFFFFF"/>
</svg>`;

const SPOTIFY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#1DB954"/>
  <path d="M16 25.5c9.8-2.8 22.8-2.3 32 2.4" fill="none" stroke="#FFFFFF" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M18.5 34.5c8.4-2.3 19.3-1.8 27 2.2" fill="none" stroke="#FFFFFF" stroke-width="3.8" stroke-linecap="round"/>
  <path d="M21 43c6.8-1.7 15.6-1.3 22 1.9" fill="none" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round"/>
</svg>`;

const FACEBOOK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#1877F2"/>
  <path d="M36.5 54V35.5h6.2l1-7.2h-7.2v-4.6c0-2.1.6-3.5 3.6-3.5h3.9v-6.5c-.7-.1-3-.3-5.6-.3-5.5 0-9.3 3.4-9.3 9.5v5.4h-6.2v7.2h6.2V54h7.4z" fill="#FFFFFF"/>
</svg>`;

const X_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#0F1419"/>
  <path d="M16 15h9.2l9.5 13.4L46.4 15H51L36.8 31.1 52 51h-9.2l-10.3-14.6L19.8 51H15l15.2-17.2L16 15zm6.7 3.7l21.2 28.6h2.8L25.5 18.7h-2.8z" fill="#FFFFFF"/>
</svg>`;

const INSTAGRAM_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#E1306C"/>
  <rect x="15" y="15" width="34" height="34" rx="10" fill="none" stroke="#FFFFFF" stroke-width="4.2"/>
  <circle cx="32" cy="32" r="8.2" fill="none" stroke="#FFFFFF" stroke-width="4.2"/>
  <circle cx="42.5" cy="21.5" r="2.6" fill="#FFFFFF"/>
</svg>`;

const LINE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#06C755"/>
  <path d="M32 14c-11.6 0-21 7.6-21 17 0 8.4 7.4 15.4 17.5 16.7.7.1 1.6.5 1.9 1.1.2.6.1 1.5.1 2.1l-.3 2c-.1.6-.4 2.3 2 1.2 2.4-1 13-7.7 17.7-13.1C52.1 38.4 53 34.9 53 31c0-9.4-9.4-17-21-17z" fill="#FFFFFF"/>
</svg>`;

const DUCKDUCKGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#DE5833"/>
  <circle cx="32" cy="32" r="20" fill="#FFFFFF"/>
  <circle cx="29" cy="27" r="2.5" fill="#1F2937"/>
  <path d="M34 31c5 0 9 1.5 9 3.6 0 2.2-4 3.4-9 3.4-2.8 0-5-1.2-5-3.5s2.2-3.5 5-3.5z" fill="#F59E0B"/>
  <path d="M23 43l5 3 5-3 5 3v-5l-5 2-5-2-5 2v0z" fill="#16A34A"/>
</svg>`;

const BILIBILI_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#00A1D6"/>
  <path d="M22 14l6 6M42 14l-6 6" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/>
  <rect x="13" y="21" width="38" height="27" rx="7" fill="none" stroke="#FFFFFF" stroke-width="4"/>
  <rect x="23" y="30" width="4" height="7" rx="2" fill="#FFFFFF"/>
  <rect x="37" y="30" width="4" height="7" rx="2" fill="#FFFFFF"/>
</svg>`;

const DISNEY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#113CCF"/>
  <path d="M13 33c7-11 27-14 38-3" fill="none" stroke="#38BDF8" stroke-width="3.8" stroke-linecap="round"/>
  <path d="M29 31h6v18h-6V31zm-6 6h18v6H23v-6z" fill="#FFFFFF"/>
</svg>`;

/** A plain map with a pin, drawn for PaiVate (not the Google Maps logo). */
const MAPS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#DCF3E4"/>
  <path d="M0 44 64 22v11L0 55z" fill="#FFFFFF"/>
  <path d="M14 0h9l19 64h-9z" fill="#FFFFFF"/>
  <path d="M44 42c8-1 15 1 20 4v18H50z" fill="#A9D8F5"/>
  <path d="M32 9c-9 0-16 7-16 16 0 11 16 28 16 28s16-17 16-28c0-9-7-16-16-16z" fill="#E5483B"/>
  <circle cx="32" cy="25" r="6.5" fill="#FFFFFF"/>
</svg>`;

const BRAND_PRESETS: readonly BrandPreset[] = [
  {
    match: (host, url) =>
      /^maps\.google\.[a-z.]+$/i.test(host) ||
      (/(^|\.)google\.[a-z.]+$/i.test(host) && /^https?:\/\/[^/]+\/maps([/?]|$)/i.test(url.trim())),
    bgColor: '#DCF3E4',
    textColor: '#1E7F4F',
    svgXml: MAPS_SVG,
  },
  {
    match: (_host, url) => url.trim().toLowerCase() === 'paivate://open-chrome',
    bgColor: '#FFFFFF',
    textColor: '#1A73E8',
    svgXml: CHROME_SVG,
  },
  {
    match: (host) => /(^|\.)google\.[a-z.]+$/i.test(host),
    bgColor: '#FFFFFF',
    textColor: '#4285F4',
    svgXml: GOOGLE_SVG,
  },
  {
    match: (host) => /(^|\.)bing\.com$/i.test(host),
    bgColor: '#F0F9FF',
    textColor: '#008373',
    svgXml: BING_SVG,
  },
  {
    match: (host) => /(^|\.)(youtube\.com|youtu\.be)$/i.test(host),
    bgColor: '#FF0000',
    textColor: '#FFFFFF',
    svgXml: YOUTUBE_SVG,
  },
  {
    match: (host) => /(^|\.)trueid\.net$/i.test(host),
    bgColor: '#E31837',
    textColor: '#FFFFFF',
    svgXml: TRUEID_SVG,
  },
  {
    match: (host) => /(^|\.)ch3plus\.com$/i.test(host),
    bgColor: '#FFFFFF',
    textColor: '#1E3A8A',
    svgXml: CH3PLUS_SVG,
  },
  {
    match: (host) => /(^|\.)wetv\.vip$/i.test(host),
    bgColor: '#FFFFFF',
    textColor: '#2563EB',
    svgXml: WETV_SVG,
  },
  {
    match: (host) => /(^|\.)(iq\.com|iqiyi\.com)$/i.test(host),
    bgColor: '#00C83C',
    textColor: '#FFFFFF',
    svgXml: IQIYI_SVG,
  },
  {
    match: (host) => /(^|\.)viu\.com$/i.test(host),
    bgColor: '#FACC15',
    textColor: '#111827',
    svgXml: VIU_SVG,
  },
  {
    match: (host) => /(^|\.)tiktok\.com$/i.test(host),
    bgColor: '#0B0B0F',
    textColor: '#FFFFFF',
    svgXml: TIKTOK_SVG,
  },
  {
    match: (host) => /(^|\.)twitch\.tv$/i.test(host),
    bgColor: '#9146FF',
    textColor: '#FFFFFF',
    svgXml: TWITCH_SVG,
  },
  {
    match: (host) => /(^|\.)spotify\.com$/i.test(host),
    bgColor: '#1DB954',
    textColor: '#FFFFFF',
    svgXml: SPOTIFY_SVG,
  },
  {
    match: (host) => /(^|\.)(facebook\.com|fb\.com)$/i.test(host),
    bgColor: '#1877F2',
    textColor: '#FFFFFF',
    svgXml: FACEBOOK_SVG,
  },
  {
    match: (host) => /(^|\.)(x\.com|twitter\.com)$/i.test(host),
    bgColor: '#0F1419',
    textColor: '#FFFFFF',
    svgXml: X_SVG,
  },
  {
    match: (host) => /(^|\.)instagram\.com$/i.test(host),
    bgColor: '#E1306C',
    textColor: '#FFFFFF',
    svgXml: INSTAGRAM_SVG,
  },
  {
    match: (host) => /(^|\.)line\.me$/i.test(host),
    bgColor: '#06C755',
    textColor: '#FFFFFF',
    svgXml: LINE_SVG,
  },
  {
    match: (host) => /(^|\.)duckduckgo\.com$/i.test(host),
    bgColor: '#DE5833',
    textColor: '#FFFFFF',
    svgXml: DUCKDUCKGO_SVG,
  },
  {
    match: (host) => /(^|\.)(bilibili\.tv|bilibili\.com)$/i.test(host),
    bgColor: '#00A1D6',
    textColor: '#FFFFFF',
    svgXml: BILIBILI_SVG,
  },
  {
    match: (host) => /(^|\.)(disneyplus\.com|hotstar\.com)$/i.test(host),
    bgColor: '#113CCF',
    textColor: '#FFFFFF',
    svgXml: DISNEY_SVG,
  },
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

/**
 * Resolves an offline vector icon matching the real site's visual identity,
 * or falls back to a clean monogram badge for custom user URLs. Zero network requests.
 */
export function getSiteIconMeta(url: string, title?: string): SiteIconMeta {
  const trimmedUrl = url.trim();
  const host = trimmedUrl ? extractHost(trimmedUrl) : '';
  const rawChar = (title?.trim() || host || 'P').replace(
    /^[^a-zA-Z0-9\u0E00-\u0E7F\u4E00-\u9FFF]+/,
    ''
  );
  const label = (rawChar.slice(0, 1) || 'P').toUpperCase();

  for (const preset of BRAND_PRESETS) {
    if (preset.match(host, trimmedUrl)) {
      return {
        svgXml: preset.svgXml,
        label,
        bgColor: preset.bgColor,
        textColor: preset.textColor,
        isMaps: false,
      };
    }
  }

  const seed = host || (title ?? '').trim().toLowerCase() || 'paivate';
  const swatch = MONOGRAM_PALETTE[hashString(seed) % MONOGRAM_PALETTE.length];

  return {
    svgXml: null,
    label,
    bgColor: swatch.bgColor,
    textColor: swatch.textColor,
    isMaps: false,
  };
}
