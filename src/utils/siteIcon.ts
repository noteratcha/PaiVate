export interface SiteIconMeta {
  /** Brand identifier when matched to a built-in vector logo (`null` for unknown sites). */
  brandId: string | null;
  /** Complete self-contained `<svg viewBox="0 0 64 64">...</svg>` for real brand logos. */
  svgXml: string | null;
  /** Short 1-3 char fallback monogram for custom unknown domains. */
  label: string;
  /** Fallback background color when `svgXml` is null. */
  bgColor: string;
  /** Fallback foreground color when `svgXml` is null. */
  textColor: string;
  /** True when the URL is Google Maps. */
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

/**
 * Authentic, multi-color vector brand logos (`viewBox="0 0 64 64"`).
 * Built strictly from pure geometric SVG primitives (`rect`, `circle`, `path`,
 * `polygon`, `linearGradient`) with zero `<text>` tags and zero external network
 * requests — rendering identically on Android, iOS, and Web while staying 100%
 * Google Play Policy Compliant.
 */
export const BRAND_SVG_XML: Readonly<Record<string, string>> = {
  googlemaps: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect x="1" y="1" width="62" height="62" rx="15" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
    <path d="M32 10c-9.94 0-18 8.06-18 18 0 4.3 1.52 8.25 4.05 11.35L32 15.5V10z" fill="#4285F4"/>
    <path d="M32 10v5.5l13.95 23.85C48.48 36.25 50 32.3 50 28c0-9.94-8.06-18-18-18z" fill="#EA4335"/>
    <path d="M18.05 39.35C22.1 44.3 29.1 50.8 31.1 54.6c.4.75 1.4.75 1.8 0l5.15-8.95L25.5 30.5l-7.45 8.85z" fill="#FBBC04"/>
    <path d="M38.05 45.65L45.95 39.35c-2.9 3.55-6.1 6.85-7.9 6.3z" fill="#34A853"/>
    <path d="M32 55.2c1.8-3.2 8.9-10.2 13.95-15.85L32 28l-6.8 14.2C28.2 46.7 30.9 53.1 32 55.2z" fill="#34A853"/>
    <circle cx="32" cy="28" r="7" fill="#FFFFFF"/>
  </svg>`,

  waze: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#33CCFF"/>
    <path d="M34 15c10.5 0 18 7.2 18 16.5 0 8.8-6.8 15.5-16.5 16.3H21c-4.2 0-7.8-2.2-9-5.8 3.2-.5 5.2-2.6 5.5-5.8C17.2 24 24.5 15 34 15z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="25" cy="48" r="5" fill="#1E293B"/>
    <circle cx="25" cy="48" r="1.8" fill="#94A3B8"/>
    <circle cx="41" cy="48" r="5" fill="#1E293B"/>
    <circle cx="41" cy="48" r="1.8" fill="#94A3B8"/>
    <circle cx="30" cy="28" r="2.2" fill="#1E293B"/>
    <circle cx="40" cy="28" r="2.2" fill="#1E293B"/>
    <path d="M29.5 34.2c2.2 2.8 8.8 2.8 11 0" fill="none" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,

  youtube: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect x="1" y="1" width="62" height="62" rx="15" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
    <rect x="9" y="16" width="46" height="32" rx="9" fill="#FF0000"/>
    <polygon points="27,23.5 27,40.5 41.5,32" fill="#FFFFFF"/>
  </svg>`,

  ytmusic: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#FF0000"/>
    <circle cx="32" cy="32" r="21" fill="none" stroke="#FFFFFF" stroke-width="3"/>
    <circle cx="32" cy="32" r="13.5" fill="#FFFFFF"/>
    <polygon points="28.5,25.5 28.5,38.5 39.5,32" fill="#FF0000"/>
  </svg>`,

  spotify: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#121212"/>
    <circle cx="32" cy="32" r="22" fill="#1ED760"/>
    <path d="M20.5 25.5c7.8-2.3 16.8-1.9 23.8 2.2" fill="none" stroke="#121212" stroke-width="3.8" stroke-linecap="round"/>
    <path d="M22.5 33c6.4-1.8 13.8-1.4 19.6 2" fill="none" stroke="#121212" stroke-width="3.3" stroke-linecap="round"/>
    <path d="M24.2 40c5.1-1.3 11-.9 15.6 1.7" fill="none" stroke="#121212" stroke-width="2.8" stroke-linecap="round"/>
  </svg>`,

  tiktok: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#000000"/>
    <path d="M38.5 14h-5.8v25.2a5.8 5.8 0 1 1-4.2-5.6v-6a11.8 11.8 0 1 0 10 11.6V25.8c2.6 2 5.9 3.1 9.5 3.1v-5.8c-5.2 0-9.5-4-9.5-9.1z" fill="#25F4EE" transform="translate(-2,-1.5)"/>
    <path d="M38.5 14h-5.8v25.2a5.8 5.8 0 1 1-4.2-5.6v-6a11.8 11.8 0 1 0 10 11.6V25.8c2.6 2 5.9 3.1 9.5 3.1v-5.8c-5.2 0-9.5-4-9.5-9.1z" fill="#FE2C55" transform="translate(2,1.5)"/>
    <path d="M38.5 14h-5.8v25.2a5.8 5.8 0 1 1-4.2-5.6v-6a11.8 11.8 0 1 0 10 11.6V25.8c2.6 2 5.9 3.1 9.5 3.1v-5.8c-5.2 0-9.5-4-9.5-9.1z" fill="#FFFFFF"/>
  </svg>`,

  netflix: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#141414"/>
    <rect x="18" y="12" width="8.5" height="40" fill="#B1060F"/>
    <rect x="37.5" y="12" width="8.5" height="40" fill="#B1060F"/>
    <polygon points="18,12 26.8,12 46,52 37.2,52" fill="#E50914"/>
  </svg>`,

  iqiyi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#00CC36"/>
    <circle cx="11.5" cy="23.5" r="2.4" fill="#FFFFFF"/>
    <rect x="9.5" y="28" width="4" height="12" rx="1.5" fill="#FFFFFF"/>
    <circle cx="23.5" cy="33" r="6.8" fill="none" stroke="#FFFFFF" stroke-width="3.6"/>
    <path d="M26 36l4.2 4.2" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round"/>
    <rect x="34" y="26" width="3.8" height="14" rx="1.5" fill="#FFFFFF"/>
    <path d="M40.5 26l4.3 7.2L49.1 26M44.8 33v7" fill="none" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="52.2" y="26" width="3.8" height="14" rx="1.5" fill="#FFFFFF"/>
  </svg>`,

  viu: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#FFB800"/>
    <path d="M12 25l6.8 16L25.6 25" fill="none" stroke="#1F2937" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="32" cy="19.5" r="2.6" fill="#FFFFFF"/>
    <rect x="29.8" y="25" width="4.4" height="16" rx="2" fill="#1F2937"/>
    <path d="M40 25v9.5a5.5 5.5 0 0 0 11 0V25" fill="none" stroke="#1F2937" stroke-width="4.4" stroke-linecap="round"/>
  </svg>`,

  wetv: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#0B132B"/>
    <path d="M18 16v32l11-7V23L18 16z" fill="#0084FF"/>
    <path d="M18 16l30 16-10 5.5-20-11V16z" fill="#FFB800"/>
    <path d="M48 32L18 48v-9.5l20-11L48 32z" fill="#00D66C"/>
  </svg>`,

  hbomax: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <defs>
      <linearGradient id="max_grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#002BE7"/>
        <stop offset="100%" stop-color="#001064"/>
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="15" fill="url(#max_grad)"/>
    <path d="M8.5 39V26.5c0-2.5 1.8-4 3.8-4s3.5 1.3 3.9 3c.6-1.8 2.1-3 4.1-3 2.3 0 4 1.6 4 4.2V39" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="34.5" cy="31" r="7.2" fill="none" stroke="#FFFFFF" stroke-width="3.6"/>
    <circle cx="34.5" cy="31" r="2.5" fill="#FFFFFF"/>
    <rect x="40" y="23.5" width="3.5" height="15.5" rx="1.6" fill="#FFFFFF"/>
    <path d="M47 24.5l9.5 14M56.5 24.5l-9.5 14" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/>
  </svg>`,

  disneyplus: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <defs>
      <linearGradient id="dp_grad" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stop-color="#040B26"/>
        <stop offset="100%" stop-color="#0D3B8E"/>
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="15" fill="url(#dp_grad)"/>
    <path d="M12 37C16 20 35 14 48 27" fill="none" stroke="#38BDF8" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M18 24h9c7.5 0 12.5 4.5 12.5 11S34.5 46 27 46h-9V24z" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M23.5 24v22" stroke="#FFFFFF" stroke-width="3.4"/>
    <path d="M48 23v10M43 28h10" stroke="#7DD3FC" stroke-width="3.2" stroke-linecap="round"/>
  </svg>`,

  bilibili: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#00AEEC"/>
    <path d="M22 13l6 7M42 13l-6 7" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/>
    <rect x="12" y="20" width="40" height="29" rx="7" fill="#FFFFFF"/>
    <path d="M21 31l5 4M43 31l-5 4" stroke="#00AEEC" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M28.5 40c1.8 2 5.2 2 7 0" fill="none" stroke="#00AEEC" stroke-width="2.8" stroke-linecap="round"/>
  </svg>`,

  google: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect x="1" y="1" width="62" height="62" rx="15" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
    <path d="M51.6 32.45c0-1.45-.13-2.85-.37-4.2H32v7.95h11c-.48 2.55-1.92 4.72-4.1 6.17v5.12h6.62c3.88-3.57 6.08-8.83 6.08-15.04z" fill="#4285F4"/>
    <path d="M32 52.4c5.52 0 10.15-1.83 13.53-4.95l-6.62-5.12c-1.83 1.23-4.17 1.96-6.91 1.96-5.31 0-9.81-3.58-11.42-8.4H13.75v5.28C17.11 47.85 24.02 52.4 32 52.4z" fill="#34A853"/>
    <path d="M20.58 35.89A12.25 12.25 0 0 1 19.94 32c0-1.35.23-2.66.64-3.89v-5.28H13.75A20.38 20.38 0 0 0 11.6 32c0 3.29.79 6.4 2.15 9.17l6.83-5.28z" fill="#FBBC05"/>
    <path d="M32 19.71c3 0 5.69 1.03 7.81 3.05l5.86-5.86C42.14 13.6 37.52 11.6 32 11.6c-7.98 0-14.89 4.55-18.25 11.23l6.83 5.28c1.61-4.82 6.11-8.4 11.42-8.4z" fill="#EA4335"/>
  </svg>`,

  duckduckgo: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#DE5833"/>
    <circle cx="32" cy="32" r="22" fill="#FFFFFF"/>
    <path d="M24 22c0-5 4.2-8.5 9.5-8.5 5 0 8.5 3.5 8.5 8.5 0 3.2-1.2 5.8-1.2 9.5 0 5.5 2.2 10.5 2.2 14.5-4.5 3.2-13.5 3.2-17.5 0 .5-5 1.5-10-.5-15.5-0.8-2.2-1-5.5-1-8.5z" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.5"/>
    <circle cx="34.5" cy="22.5" r="2.2" fill="#0F172A"/>
    <path d="M37 25.5c4.8-.6 9.5.8 9.5 3.2 0 2.5-5.2 3.8-10 2.8z" fill="#FFC300"/>
    <polygon points="27,43 33,46 27,49" fill="#4CBA3F"/>
    <polygon points="39,43 33,46 39,49" fill="#4CBA3F"/>
    <circle cx="33" cy="46" r="1.8" fill="#15803D"/>
  </svg>`,

  facebook: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#1877F2"/>
    <path d="M43.5 41.2l1.4-9.2h-8.8v-6c0-2.5 1.2-5 5.2-5h4v-7.8s-3.6-.6-7.1-.6c-7.3 0-12 4.4-12 12.4v7H18v9.2h8.2V64h9.9V41.2h7.4z" fill="#FFFFFF"/>
  </svg>`,

  instagram: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <defs>
      <linearGradient id="ig_grad" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stop-color="#FEDA75"/>
        <stop offset="25%" stop-color="#FA7E1E"/>
        <stop offset="52%" stop-color="#D62976"/>
        <stop offset="78%" stop-color="#962FBF"/>
        <stop offset="100%" stop-color="#4F5BD5"/>
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="15" fill="url(#ig_grad)"/>
    <rect x="13" y="13" width="38" height="38" rx="11" fill="none" stroke="#FFFFFF" stroke-width="4"/>
    <circle cx="32" cy="32" r="9" fill="none" stroke="#FFFFFF" stroke-width="4"/>
    <circle cx="43.2" cy="20.8" r="2.6" fill="#FFFFFF"/>
  </svg>`,

  x: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#000000"/>
    <path d="M36.3 28.6L50.2 13h-3.3L34.8 26.5 25.1 13H14l14.6 20.8L14 50h3.3l12.8-14.3L40.3 50h11.1L36.3 28.6zm-4.5 5.1l-1.5-2.1L18.5 15.5h5.1l9.5 13.4 1.5 2.1 12.4 17.5h-5.1L31.8 33.7z" fill="#FFFFFF"/>
  </svg>`,

  line: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#06C755"/>
    <path d="M32 13c-12.1 0-22 8-22 17.8 0 8.8 7.8 16.2 18.4 17.6.7.1 1.7.5 1.9 1.1.2.6.1 1.5.1 2.1l-.3 2c-.1.6-.5 2.4 2.1 1.3 2.6-1.1 14-8.2 19.1-14.1C53.2 38 54 34.5 54 30.8 54 21 44.1 13 32 13z" fill="#FFFFFF"/>
  </svg>`,

  shopee: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#EE4D2D"/>
    <path d="M24 22a8 8 0 0 1 16 0" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M16 22h32l-2.6 28a4 4 0 0 1-4 3.6H22.6a4 4 0 0 1-4-3.6L16 22z" fill="#FFFFFF"/>
    <path d="M36.8 31.2c-1.5-1.2-4.8-1.5-6.8-.5-2 1-2.2 3.5 0 4.6l4.8 2c2.8 1.2 2.6 4.8-.4 6-2.5 1-6 .5-7.8-1" fill="none" stroke="#EE4D2D" stroke-width="3.2" stroke-linecap="round"/>
  </svg>`,

  lazada: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#0F146D"/>
    <path d="M32 48L13 36.5v-15L23.5 15 32 20.5 40.5 15 51 21.5v15L32 48z" fill="#F57224"/>
    <path d="M32 48V29.5L51 21.5v15L32 48z" fill="#FF2E93"/>
  </svg>`,

  github: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#181717"/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="M32 12c-11.05 0-20 8.95-20 20 0 8.84 5.73 16.34 13.68 18.98 1 .18 1.37-.43 1.37-.96 0-.48-.02-2.06-.03-3.73-5.56 1.21-6.74-2.36-6.74-2.36-.91-2.31-2.22-2.92-2.22-2.92-1.81-1.24.14-1.22.14-1.22 2 .14 3.06 2.06 3.06 2.06 1.78 3.05 4.67 2.17 5.81 1.66.18-1.29.7-2.17 1.27-2.67-4.44-.5-9.11-2.22-9.11-9.88 0-2.18.78-3.97 2.06-5.37-.21-.5-.89-2.54.2-5.29 0 0 1.68-.54 5.5 2.05a19.1 19.1 0 0 1 10 0c3.82-2.59 5.5-2.05 5.5-2.05 1.09 2.75.41 4.79.2 5.29 1.28 1.4 2.06 3.19 2.06 5.37 0 7.68-4.68 9.37-9.13 9.86.72.62 1.36 1.84 1.36 3.71 0 2.68-.02 4.84-.02 5.5 0 .54.36 1.16 1.38.96C46.27 48.33 52 40.84 52 32c0-11.05-8.95-20-20-20z" fill="#FFFFFF"/>
  </svg>`,

  wikipedia: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect x="1" y="1" width="62" height="62" rx="15" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
    <path d="M13 21l8.5 23L29 26l7.5 18L45 21M24 21l8 20 8-20" fill="none" stroke="#0F172A" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  pantip: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill="#3B1E6D"/>
    <circle cx="32" cy="32" r="18" fill="none" stroke="#FBBF24" stroke-width="4"/>
    <circle cx="26" cy="28" r="2.6" fill="#FFFFFF"/>
    <circle cx="38" cy="28" r="2.6" fill="#FFFFFF"/>
    <path d="M24.5 36.5c2.5 3.5 12.5 3.5 15 0" fill="none" stroke="#FBBF24" stroke-width="3.4" stroke-linecap="round"/>
  </svg>`,

  gac: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <defs>
      <linearGradient id="gac_bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0F172A"/>
        <stop offset="100%" stop-color="#1E293B"/>
      </linearGradient>
      <linearGradient id="gac_metal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F8FAFC"/>
        <stop offset="55%" stop-color="#CBD5E1"/>
        <stop offset="100%" stop-color="#38BDF8"/>
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="15" fill="url(#gac_bg)"/>
    <ellipse cx="32" cy="32" rx="22" ry="14.5" fill="none" stroke="url(#gac_metal)" stroke-width="3.2"/>
    <path d="M44 26.5H27.5c-4.5 0-7.8 2.4-7.8 5.5s3.3 5.5 7.8 5.5h11.2c3.2 0 5.5-1.5 5.8-3.8H32.5" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18 32l11-5.5M46 32l-9 5.5" stroke="#38BDF8" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`,
};

interface BrandRule {
  brandId: string;
  match: RegExp;
  label: string;
  bgColor: string;
  textColor: string;
}

const KNOWN_BRANDS: readonly BrandRule[] = [
  { brandId: 'ytmusic', match: /^music\.youtube\.com$/i, label: 'YTM', bgColor: '#FF0000', textColor: '#FFFFFF' },
  { brandId: 'youtube', match: /(^|\.)youtube\.com$|(^|\.)youtu\.be$/i, label: 'YT', bgColor: '#FF0000', textColor: '#FFFFFF' },
  { brandId: 'spotify', match: /(^|\.)spotify\.com$/i, label: 'SP', bgColor: '#121212', textColor: '#1ED760' },
  { brandId: 'waze', match: /(^|\.)waze\.com$/i, label: 'WZ', bgColor: '#33CCFF', textColor: '#1E293B' },
  { brandId: 'iqiyi', match: /(^|\.)iq\.com$|(^|\.)iqiyi\.com$/i, label: 'iQ', bgColor: '#00CC36', textColor: '#FFFFFF' },
  { brandId: 'viu', match: /(^|\.)viu\.com$/i, label: 'V', bgColor: '#FFB800', textColor: '#1F2937' },
  { brandId: 'hbomax', match: /(^|\.)hbomax\.com$|(^|\.)max\.com$/i, label: 'MAX', bgColor: '#002BE7', textColor: '#FFFFFF' },
  { brandId: 'disneyplus', match: /(^|\.)disneyplus\.com$|(^|\.)hotstar\.com$/i, label: 'D+', bgColor: '#0B357A', textColor: '#FFFFFF' },
  { brandId: 'bilibili', match: /(^|\.)bilibili\.tv$|(^|\.)bilibili\.com$/i, label: 'Bi', bgColor: '#00AEEC', textColor: '#FFFFFF' },
  { brandId: 'wetv', match: /(^|\.)wetv\.vip$/i, label: 'We', bgColor: '#0B132B', textColor: '#FFFFFF' },
  { brandId: 'netflix', match: /(^|\.)netflix\.com$/i, label: 'N', bgColor: '#141414', textColor: '#E50914' },
  { brandId: 'google', match: /(^|\.)google\.[a-z.]+$/i, label: 'G', bgColor: '#FFFFFF', textColor: '#4285F4' },
  { brandId: 'duckduckgo', match: /(^|\.)duckduckgo\.com$/i, label: 'D', bgColor: '#DE5833', textColor: '#FFFFFF' },
  { brandId: 'wikipedia', match: /(^|\.)wikipedia\.org$/i, label: 'W', bgColor: '#F8FAFC', textColor: '#0F172A' },
  { brandId: 'github', match: /(^|\.)github\.com$/i, label: 'GH', bgColor: '#181717', textColor: '#FFFFFF' },
  { brandId: 'facebook', match: /(^|\.)facebook\.com$|(^|\.)fb\.com$/i, label: 'f', bgColor: '#1877F2', textColor: '#FFFFFF' },
  { brandId: 'instagram', match: /(^|\.)instagram\.com$/i, label: 'IG', bgColor: '#D62976', textColor: '#FFFFFF' },
  { brandId: 'line', match: /(^|\.)line\.me$/i, label: 'L', bgColor: '#06C755', textColor: '#FFFFFF' },
  { brandId: 'pantip', match: /(^|\.)pantip\.com$/i, label: 'P', bgColor: '#3B1E6D', textColor: '#FFFFFF' },
  { brandId: 'tiktok', match: /(^|\.)tiktok\.com$/i, label: 'TT', bgColor: '#000000', textColor: '#FFFFFF' },
  { brandId: 'x', match: /(^|\.)x\.com$|(^|\.)twitter\.com$/i, label: 'X', bgColor: '#000000', textColor: '#FFFFFF' },
  { brandId: 'shopee', match: /(^|\.)shopee\.[a-z.]+$/i, label: 'S', bgColor: '#EE4D2D', textColor: '#FFFFFF' },
  { brandId: 'lazada', match: /(^|\.)lazada\.[a-z.]+$/i, label: 'L', bgColor: '#0F146D', textColor: '#FFFFFF' },
  { brandId: 'gac', match: /(^|\.)(gac-international\.com|gacgroup\.com|aionauto\.com|aionv\.app)$/i, label: 'GAC', bgColor: '#0F172A', textColor: '#38BDF8' },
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
 * Resolves an authentic, offline vector SVG brand logo (`svgXml`) or fallback
 * monogram badge from a URL and optional title. Never makes any external
 * third-party network request.
 */
export function getSiteIconMeta(url: string, title?: string): SiteIconMeta {
  const trimmedUrl = url.trim();
  if (/^paivate:\/\/(launch-gac-split|gac|aion)/i.test(trimmedUrl)) {
    return {
      brandId: 'gac',
      svgXml: BRAND_SVG_XML.gac,
      label: 'GAC',
      bgColor: '#0F172A',
      textColor: '#38BDF8',
      isMaps: false,
    };
  }
  if (trimmedUrl && GOOGLE_MAPS_URL_PATTERN.test(trimmedUrl)) {
    return {
      brandId: 'googlemaps',
      svgXml: BRAND_SVG_XML.googlemaps,
      label: 'M',
      bgColor: '#FFFFFF',
      textColor: '#16A34A',
      isMaps: true,
    };
  }

  const host = trimmedUrl ? extractHost(trimmedUrl) : '';
  if (host) {
    const matched = KNOWN_BRANDS.find((rule) => rule.match.test(host));
    if (matched) {
      return {
        brandId: matched.brandId,
        svgXml: BRAND_SVG_XML[matched.brandId] ?? null,
        label: matched.label,
        bgColor: matched.bgColor,
        textColor: matched.textColor,
        isMaps: false,
      };
    }
  }

  const seed = host || (title ?? '').trim().toLowerCase() || 'paivate';
  const swatch = FALLBACK_PALETTE[hashString(seed) % FALLBACK_PALETTE.length];
  const rawChar = (title?.trim() || host || 'P').replace(
    /^[^a-zA-Z0-9\u0E00-\u0E7F\u4E00-\u9FFF]+/,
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
