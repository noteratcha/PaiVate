import type { BrandIconId } from '../utils/siteIcon';
import chrome from '../../assets/brands/chrome.png';
import iqiyi from '../../assets/brands/iqiyi.png';
import netflix from '../../assets/brands/netflix.png';
import viu from '../../assets/brands/viu.png';
import wetv from '../../assets/brands/wetv.png';
import youtube from '../../assets/brands/youtube.png';

/**
 * Bundled logo tiles (owner-supplied, prepared by
 * scripts/prepare-brand-icons.py). Offline — no favicon requests (BUG-022).
 * In-app shortcut icons only, never the app icon or store listing.
 */
export const BRAND_IMAGES: Record<BrandIconId, number> = {
  youtube,
  netflix,
  wetv,
  iqiyi,
  viu,
  chrome,
};
