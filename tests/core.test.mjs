import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

import {
  buildSearchUrl,
  getDisplayHost,
  getFaviconUrl,
  isDownloadableUrl,
  isExternalScheme,
  isSecureUrl,
  resolveInputToUrl,
} from '../src/utils/urlHelper.ts';
import {
  AD_BLOCK_INJECTED_JS,
  SCROLL_DETECTION_INJECTED_JS,
  shouldBlockRequest,
} from '../src/utils/adBlockRules.ts';
import { MAX_MOUNTED_TABS, updateMountedTabPool } from '../src/utils/tabPool.ts';
import {
  buildFindInPageJS,
  CLEAR_FIND_JS,
  FIND_NEXT_JS,
  FIND_PREV_JS,
} from '../src/utils/findInPageHelper.ts';
import {
  buildPageTextZoomJS,
  getNextPageTextZoom,
  SCROLL_TO_TOP_ON_OPEN_JS,
  stepPageTextZoom,
  TRIGGER_VIDEO_FOCUS_JS,
} from '../src/utils/pageHelper.ts';
import {
  AUTO_UNMUTE_INJECTED_JS,
  BACKGROUND_AUDIO_INJECTED_JS,
} from '../src/utils/mediaHelper.ts';
import { getContainFullscreenJS } from '../src/utils/fullscreenHelper.ts';
import {
  buildCarPlaySyncPayload,
  parseCarPlayDeepLink,
} from '../src/utils/carPlayBridge.ts';
import {
  ANDROID_DESKTOP_USER_AGENT,
  ANDROID_MOBILE_USER_AGENT,
  getUserAgent,
  IOS_DESKTOP_USER_AGENT,
  IOS_MOBILE_USER_AGENT,
} from '../src/utils/userAgents.ts';
import {
  classifyMapsNavigation,
  DEFAULT_SPLIT_PRIMARY_URL,
  isGoogleMapsUrl,
  MAPS_DISMISS_APP_PROMPT_JS,
  parseAndroidIntentUrl,
} from '../src/utils/mapsHelper.ts';
import {
  parseCoordinates,
  parseMapsDestination,
} from '../src/core/navigation/destination.ts';
import {
  isOwnerKey,
  isOwnerKeyCheckUrl,
  normalizeOwnerKey,
  parseOwnerKeyReply,
  OWNER_KEY_ENABLED,
  OWNER_KEY_SHA256,
  sha256Hex,
} from '../src/utils/ownerKey.ts';
import {
  DARK_NORMAL_THEME,
  LIGHT_NORMAL_THEME,
  PRIVATE_THEME,
} from '../src/theme/colors.ts';
import {
  canUseFeature,
  entitlementFromStore,
  getPlanCatalogItem,
  isEntitlementActive,
  isPaywallActive,
  LIFETIME_REVERIFY_MS,
  needsEntitlementRefresh,
  OFFLINE_GRACE_MS,
  PAYWALL_ENABLED,
  VIP_PLAN_CATALOG,
} from '../src/utils/premium.ts';
import {
  advanceDailyQuota,
  createInitialQuotaState,
  DAILY_FREE_LIMIT_SECONDS,
  formatCountdownHMS,
  formatRemainingQuotaShort,
  formatRemainingQuotaWithPrefix,
  getRemainingSeconds,
  isDailyQuotaExceeded,
  shouldTriggerFiveMinWarning,
} from '../src/utils/dailyQuota.ts';
import {
  buildSessionSnapshot,
  findRecentById,
  mediaItemId,
  PLAY_WHEN_READY_JS,
  recentItemId,
} from '../src/core/media/mediaSession.ts';
import withAndroidAuto from '../plugins/withAndroidAuto.js';
import { getSiteIconMeta } from '../src/utils/siteIcon.ts';
import {
  DEFAULT_CATEGORIZED_SPEED_DIAL,
  inferAppCategory,
  partitionSpeedDialSections,
  simplifySpeedDial,
  upgradeSpeedDialToCategorized,
} from '../src/utils/appCategories.ts';
import { getTranslations } from '../src/i18n/translations.ts';
import {
  addRecentMedia,
  buildMediaCommandJS,
  clearPrivateNowPlaying,
  EMPTY_NOW_PLAYING,
  MAX_RECENT_MEDIA,
  MEDIA_REPORT_NOW_JS,
  MEDIA_SESSION_BRIDGE_JS,
  parseMediaStateMessage,
  pruneNowPlayingTabs,
  reduceMediaState,
} from '../src/core/media/nowPlaying.ts';

const { applyAndroidAuto, applyParkedApp, isAndroidAutoEnabled, isParkedAppEnabled } = withAndroidAuto;

describe('urlHelper', () => {
  it('resolves full URLs, bare domains, IPs, and search queries', () => {
    assert.equal(resolveInputToUrl('', 'google'), '');
    assert.equal(resolveInputToUrl('   ', 'google'), '');
    assert.equal(
      resolveInputToUrl('https://youtube.com/watch?v=1', 'google'),
      'https://youtube.com/watch?v=1'
    );
    assert.equal(
      resolveInputToUrl('example.com/path', 'google'),
      'https://example.com/path'
    );
    assert.equal(
      resolveInputToUrl('localhost:8081', 'duckduckgo'),
      'https://localhost:8081'
    );
    assert.equal(
      resolveInputToUrl('192.168.1.1', 'google'),
      'https://192.168.1.1'
    );
    assert.equal(
      resolveInputToUrl('ก๋วยเตี๋ยว เรือ', 'google'),
      'https://www.google.com/search?q=' + encodeURIComponent('ก๋วยเตี๋ยว เรือ')
    );
    assert.equal(
      resolveInputToUrl('privacy browser', 'duckduckgo'),
      'https://duckduckgo.com/?q=privacy%20browser'
    );
    assert.equal(
      buildSearchUrl('  paivate  ', 'duckduckgo'),
      'https://duckduckgo.com/?q=paivate'
    );
  });

  it('detects HTTPS, display host, and privacy-first zero-leak favicons cleanly', () => {
    assert.equal(isSecureUrl('https://paivate.vercel.app'), true);
    assert.equal(isSecureUrl('HTTPS://EXAMPLE.COM'), true);
    assert.equal(isSecureUrl('http://example.com'), false);
    assert.equal(getDisplayHost('https://www.youtube.com/watch?v=abc'), 'youtube.com');
    assert.equal(getDisplayHost(''), '');
    // Privacy-first: never construct external third-party favicon API URLs
    assert.equal(getFaviconUrl('https://maps.google.com/maps'), undefined);
    assert.equal(getFaviconUrl('https://example.com'), undefined);
    assert.equal(getFaviconUrl('about:blank'), undefined);

    // Offline real-reference SVG icons for known sites, monogram fallback for unknown sites
    const yt = getSiteIconMeta('https://m.youtube.com', 'YouTube');
    assert.ok(typeof yt.svgXml === 'string' && yt.svgXml.includes('<svg'));
    assert.equal(yt.label, 'Y');
    assert.equal(yt.bgColor.toUpperCase(), '#FF0000');
    assert.equal(getSiteIconMeta('https://xyoutube.com', 'Fake').svgXml, null);
    assert.equal(getSiteIconMeta('https://unknown-site.example.org', 'ไปเวท').label, 'ไ');
  });

  it('classifies external schemes and downloadable file links', () => {
    assert.equal(isExternalScheme('https://google.com'), false);
    assert.equal(isExternalScheme('http://example.com'), false);
    assert.equal(isExternalScheme('about:blank'), false);
    assert.equal(isExternalScheme('tel:0812345678'), true);
    assert.equal(isExternalScheme('mailto:hi@paivate.app'), true);
    assert.equal(isExternalScheme('line://ti/p/abc'), true);
    assert.equal(isExternalScheme('sidestore://source?url=https://paivate.vercel.app/source.json'), true);

    assert.equal(isDownloadableUrl('https://paivate.vercel.app/downloads/PaiVate-v1.0.0-unsigned.ipa'), true);
    assert.equal(isDownloadableUrl('https://example.com/report.PDF?token=123'), true);
    assert.equal(isDownloadableUrl('https://example.com/article.html'), false);
  });
});

describe('adBlockRules', () => {
  it('blocks known ad/tracker domains and subdomains while allowing clean sites', () => {
    assert.equal(shouldBlockRequest('https://doubleclick.net/pixel'), true);
    assert.equal(shouldBlockRequest('https://stats.g.doubleclick.net/r/collect'), true);
    assert.equal(shouldBlockRequest('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'), true);
    assert.equal(shouldBlockRequest('https://www.google-analytics.com/g/collect'), true);

    assert.equal(shouldBlockRequest('https://www.youtube.com/watch?v=123'), false);
    assert.equal(shouldBlockRequest('https://maps.google.com/'), false);
    assert.equal(shouldBlockRequest('https://paivate.vercel.app/'), false);
    assert.equal(shouldBlockRequest('tel:12345'), false);
    assert.equal(shouldBlockRequest('not a url'), false);
  });
});

describe('tabPool (MRU mounted WebViews + Private burn safety)', () => {
  it('keeps active tab first, caps at MAX_MOUNTED_TABS, and ignores blank tabs', () => {
    const tabs = [
      { id: 't1', url: 'https://youtube.com' },
      { id: 't2', url: 'https://google.com' },
      { id: 't3', url: 'https://wikipedia.org' },
      { id: 't4', url: 'https://github.com' },
      { id: 't5', url: 'https://paivate.vercel.app' },
      { id: 't6', url: '' },
    ];

    let pool = updateMountedTabPool([], 't1', tabs);
    assert.deepEqual(pool, ['t1']);

    pool = updateMountedTabPool(pool, 't2', tabs);
    pool = updateMountedTabPool(pool, 't3', tabs);
    pool = updateMountedTabPool(pool, 't4', tabs);
    assert.deepEqual(pool, ['t4', 't3', 't2', 't1']);
    assert.equal(pool.length, MAX_MOUNTED_TABS);

    // Adding a 5th active tab evicts the least-recently-used tab (t1)
    pool = updateMountedTabPool(pool, 't5', tabs);
    assert.deepEqual(pool, ['t5', 't4', 't3', 't2']);

    // Blank Speed Dial tab (t6) is never added to the WebView pool
    pool = updateMountedTabPool(pool, 't6', tabs);
    assert.deepEqual(pool, ['t5', 't4', 't3', 't2']);
  });

  it('immediately removes closed or Quick-Burned private tabs from the pool', () => {
    const beforeBurn = [
      { id: 'normal_1', url: 'https://youtube.com' },
      { id: 'priv_1', url: 'https://duckduckgo.com' },
      { id: 'priv_2', url: 'https://example.com' },
    ];
    let pool = updateMountedTabPool(['priv_1', 'normal_1'], 'priv_2', beforeBurn);
    assert.deepEqual(pool, ['priv_2', 'priv_1', 'normal_1']);

    // Simulate Quick Burn: private tabs wiped from store
    const afterBurn = [{ id: 'normal_1', url: 'https://youtube.com' }];
    pool = updateMountedTabPool(pool, 'normal_1', afterBurn);
    assert.deepEqual(pool, ['normal_1']);
  });
});

describe('injected WebView JS syntax & escaping', () => {
  it('compiles all injected scripts without syntax errors', () => {
    const scripts = [
      ['AD_BLOCK_INJECTED_JS', AD_BLOCK_INJECTED_JS],
      ['SCROLL_DETECTION_INJECTED_JS', SCROLL_DETECTION_INJECTED_JS],
      ['SCROLL_TO_TOP_ON_OPEN_JS', SCROLL_TO_TOP_ON_OPEN_JS],
      ['AUTO_UNMUTE_INJECTED_JS', AUTO_UNMUTE_INJECTED_JS],
      ['BACKGROUND_AUDIO_INJECTED_JS', BACKGROUND_AUDIO_INJECTED_JS],
      ['getContainFullscreenJS(true, false)', getContainFullscreenJS(true, false)],
      ['getContainFullscreenJS(false, true)', getContainFullscreenJS(false, true)],
      ['FIND_NEXT_JS', FIND_NEXT_JS],
      ['FIND_PREV_JS', FIND_PREV_JS],
      ['CLEAR_FIND_JS', CLEAR_FIND_JS],
      ['buildFindInPageJS(special chars)', buildFindInPageJS('ไปเวท "quote" \'single\' \\slash\\ (regex)*')],
      ['MAPS_DISMISS_APP_PROMPT_JS', MAPS_DISMISS_APP_PROMPT_JS],
      ['buildPageTextZoomJS(100)', buildPageTextZoomJS(100)],
      ['buildPageTextZoomJS(130)', buildPageTextZoomJS(130)],
      ['TRIGGER_VIDEO_FOCUS_JS', TRIGGER_VIDEO_FOCUS_JS],
    ];

    for (const [label, script] of scripts) {
      assert.doesNotThrow(() => new Function(script), `Syntax error in ${label}`);
    }

    assert.equal(getNextPageTextZoom(100), 115);
    assert.equal(getNextPageTextZoom(150), 85);
    assert.equal(stepPageTextZoom(100, 1), 115);
    assert.equal(stepPageTextZoom(100, -1), 85);
    assert.equal(stepPageTextZoom(85, -1), 85);
    assert.equal(stepPageTextZoom(150, 1), 150);
  });
});

describe('i18n translations parity (th, en & zh)', () => {
  it('has identical keys and non-empty strings in Thai, English, and Chinese', () => {
    const th = getTranslations('th');
    const en = getTranslations('en');
    const zh = getTranslations('zh');
    const thKeys = Object.keys(th).sort();
    const enKeys = Object.keys(en).sort();
    const zhKeys = Object.keys(zh).sort();
    assert.deepEqual(thKeys, enKeys);
    assert.deepEqual(thKeys, zhKeys);

    for (const key of thKeys) {
      assert.equal(typeof th[key], 'string', `th.${key} must be string`);
      assert.equal(typeof en[key], 'string', `en.${key} must be string`);
      assert.equal(typeof zh[key], 'string', `zh.${key} must be string`);
      assert.ok(th[key].trim().length > 0, `th.${key} must not be empty`);
      assert.ok(en[key].trim().length > 0, `en.${key} must not be empty`);
      assert.ok(zh[key].trim().length > 0, `zh.${key} must not be empty`);
    }
  });
});

describe('carPlayBridge (sync payload & deep link security)', () => {
  it('filters non-HTTP URLs, caps items at 12, and maps Speed Dial + Bookmarks', () => {
    const speedDial = Array.from({ length: 15 }, (_, i) => ({
      id: `sd_${i}`,
      title: `Site ${i}`,
      url: `https://site${i}.example.com`,
    }));
    speedDial.unshift({
      id: 'sd_bad',
      title: 'Bad',
      url: 'javascript:alert(1)',
    });

    const payload = buildCarPlaySyncPayload({
      language: 'th',
      adBlockerEnabled: true,
      speedDial,
      bookmarks: [
        {
          id: 'bm_1',
          title: 'YouTube',
          url: 'https://m.youtube.com',
          folderId: null,
          createdAt: 1,
        },
        {
          id: 'bm_bad',
          title: 'Local',
          url: 'file:///etc/passwd',
          folderId: null,
          createdAt: 2,
        },
      ],
    });

    assert.equal(payload.speedDial.length, 12);
    assert.equal(payload.speedDial[0].id, 'sd_0');
    assert.equal(payload.bookmarks.length, 1);
    assert.equal(payload.bookmarks[0].url, 'https://m.youtube.com');
  });

  it('parses valid paivate:// CarPlay links and rejects unsafe schemes', () => {
    assert.deepEqual(
      parseCarPlayDeepLink('paivate://open?url=https%3A%2F%2Fm.youtube.com%2Fwatch%3Fv%3D1'),
      { type: 'open_url', url: 'https://m.youtube.com/watch?v=1' }
    );
    // Split Screen was removed: the old toggle action is no longer accepted.
    assert.equal(parseCarPlayDeepLink('paivate://action?name=toggle_split'), null);
    assert.equal(parseCarPlayDeepLink('paivate://open?url=javascript:alert(1)'), null);
    assert.equal(parseCarPlayDeepLink('paivate://open?url=tel:0812345678'), null);
    assert.equal(parseCarPlayDeepLink('https://example.com'), null);
  });
});

describe('YouTube is left untouched (Google Play / YouTube ToS)', () => {
  it('injected ad-block, auto-unmute and background-audio scripts stop on YouTube only', () => {
    const scripts = [AD_BLOCK_INJECTED_JS, AUTO_UNMUTE_INJECTED_JS, BACKGROUND_AUDIO_INJECTED_JS];
    for (const js of scripts) {
      const match = js.match(/if \((\/.*?\/i)\.test\(location\.hostname\)\) return;/);
      assert.ok(match, 'script must start with the YouTube guard');
      const body = match[1];
      const rx = new RegExp(body.slice(1, -2), 'i');
      for (const host of ['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'www.youtube-nocookie.com']) {
        assert.equal(rx.test(host), true, `${host} must be skipped`);
      }
      for (const host of ['www.netflix.com', 'wetv.vip', 'xyoutube.com', 'youtube.com.evil.test']) {
        assert.equal(rx.test(host), false, `${host} must not be skipped`);
      }
    }
  });
});

describe('userAgents (iOS & Android)', () => {
  it('returns platform-appropriate mobile and desktop user agents', () => {
    assert.equal(getUserAgent(false, 'ios'), IOS_MOBILE_USER_AGENT);
    assert.equal(getUserAgent(true, 'ios'), IOS_DESKTOP_USER_AGENT);
    assert.equal(getUserAgent(false, 'android'), ANDROID_MOBILE_USER_AGENT);
    assert.equal(getUserAgent(true, 'android'), ANDROID_DESKTOP_USER_AGENT);
    assert.match(ANDROID_MOBILE_USER_AGENT, /Android 10; K.*Chrome\/134/i);
    assert.match(IOS_MOBILE_USER_AGENT, /iPhone/i);
  });
});

describe('mapsHelper (Google Maps detection & Android intent:// routing)', () => {
  it('identifies Google Maps URLs without confusing Google Search', () => {
    assert.equal(isGoogleMapsUrl(DEFAULT_SPLIT_PRIMARY_URL), true);
    assert.equal(isGoogleMapsUrl('https://maps.google.co.th/?q=Bangkok'), true);
    assert.equal(isGoogleMapsUrl('https://www.google.co.th/maps/dir/A/B'), true);
    assert.equal(isGoogleMapsUrl('https://maps.app.goo.gl/abc123'), true);
    assert.equal(isGoogleMapsUrl('https://www.google.com/search?q=maps'), false);
    assert.equal(isGoogleMapsUrl('https://m.youtube.com/watch?v=1'), false);
  });

  it('parses Android intent:// URIs and loads web fallback smoothly for non-nav intents', () => {
    const dirIntent =
      'intent://www.google.com/maps/dir/?api=1&destination=Bangkok#Intent;scheme=https;package=com.google.android.apps.maps;S.browser_fallback_url=https%3A%2F%2Fwww.google.com%2Fmaps%2Fdir%2FBangkok;end';
    const parsed = parseAndroidIntentUrl(dirIntent);
    assert.ok(parsed);
    assert.equal(parsed.scheme, 'https');
    assert.equal(parsed.packageName, 'com.google.android.apps.maps');
    assert.equal(parsed.fallbackUrl, 'https://www.google.com/maps/dir/Bangkok');
    assert.equal(
      parsed.reconstructedUrl,
      'https://www.google.com/maps/dir/?api=1&destination=Bangkok'
    );

    // Directions browse intent should load the web fallback without nagging alert
    assert.deepEqual(classifyMapsNavigation(dirIntent, 'android'), {
      action: 'load_fallback',
      url: 'https://www.google.com/maps/dir/Bangkok',
    });
  });

  it('prompts with an openable external URL for explicit turn-by-turn navigation', () => {
    const navIntent =
      'intent://q=13.7563,100.5018#Intent;scheme=google.navigation;package=com.google.android.apps.maps;end';
    assert.deepEqual(classifyMapsNavigation(navIntent, 'android'), {
      action: 'prompt_external',
      externalUrl: 'google.navigation:q=13.7563,100.5018',
      fallbackUrl: null,
    });

    const iosNav = 'https://www.google.com/maps/dir/?api=1&destination=Ubon&dir_action=navigate';
    assert.deepEqual(classifyMapsNavigation(iosNav, 'ios'), {
      action: 'prompt_external',
      externalUrl: iosNav,
      fallbackUrl: null,
    });

    assert.deepEqual(
      classifyMapsNavigation('https://www.google.com/maps/place/Ubon', 'android'),
      { action: 'allow' }
    );

    // Ensure Thai/English/Chinese Android Google Maps stay-on-web labels are covered
    assert.ok(MAPS_DISMISS_APP_PROMPT_JS.includes('ใช้เว็บต่อไป'));
    assert.ok(MAPS_DISMISS_APP_PROMPT_JS.includes('Keep using web'));
    assert.ok(MAPS_DISMISS_APP_PROMPT_JS.includes('继续使用网页版'));
  });
});

describe('premium (Monthly $3 & Lifetime $10 USD VIP catalog)', () => {
  it('sells VIP Lifetime $10 and VIP Monthly $3 (no Yearly; owner decision 2026-12-09)', () => {
    assert.equal(PAYWALL_ENABLED, true);
    assert.deepEqual(VIP_PLAN_CATALOG.map((p) => p.plan), ['lifetime', 'monthly']);
    assert.equal(getPlanCatalogItem('lifetime').priceDisplayUsd, '$10');
    assert.equal(getPlanCatalogItem('monthly').priceDisplayUsd, '$3');
    assert.equal(getPlanCatalogItem('monthly').playBasePlanId, 'monthly-base');
    assert.equal(getPlanCatalogItem('monthly').storeProductId, 'paivate_vip');
    assert.equal(getPlanCatalogItem('lifetime').storeProductId, 'paivate_vip_lifetime');
    assert.equal(getPlanCatalogItem('lifetime').playBasePlanId, null);
  });

  it('validates active, expired, lifetime, and revoked VIP entitlements accurately', () => {
    const now = Date.UTC(2026, 10, 30, 12, 0, 0);
    assert.equal(
      isEntitlementActive(
        { plan: 'free', status: 'none', source: 'none', expiresAt: null, lastVerifiedAt: null },
        now
      ),
      false
    );
    assert.equal(
      isEntitlementActive(
        { plan: 'yearly', status: 'active', source: 'google_play', expiresAt: now + 60_000, lastVerifiedAt: now },
        now
      ),
      true
    );
    assert.equal(
      isEntitlementActive(
        { plan: 'yearly', status: 'active', source: 'google_play', expiresAt: now - 1, lastVerifiedAt: now },
        now
      ),
      false
    );
    assert.equal(
      isEntitlementActive(
        { plan: 'lifetime', status: 'active', source: 'google_play', expiresAt: null, lastVerifiedAt: now },
        now
      ),
      true
    );
    // Refunded lifetime must immediately revoke access
    assert.equal(
      isEntitlementActive(
        { plan: 'lifetime', status: 'revoked', source: 'google_play', expiresAt: null, lastVerifiedAt: now },
        now
      ),
      false
    );

    assert.equal(
      needsEntitlementRefresh(
        { plan: 'monthly', status: 'active', source: 'google_play', expiresAt: now + 1000, lastVerifiedAt: now - OFFLINE_GRACE_MS },
        now
      ),
      true
    );
    assert.equal(
      needsEntitlementRefresh(
        { plan: 'lifetime', status: 'active', source: 'google_play', expiresAt: null, lastVerifiedAt: now - LIFETIME_REVERIFY_MS + 1000 },
        now
      ),
      false
    );
    assert.equal(isPaywallActive(), true);
    assert.equal(canUseFeature('unlimitedDailyUsage', false), false);
    assert.equal(canUseFeature('unlimitedDailyUsage', true), true);
  });

  it('production release: PAYWALL_ENABLED is true, sandbox is rejected, and VIP needs store verification within offline grace', () => {
    const now = Date.UTC(2026, 11, 4, 12, 0, 0);
    assert.equal(PAYWALL_ENABLED, true, 'production build always enforces real billing');
    const lifetime = { plan: 'lifetime', status: 'active', source: 'google_play', expiresAt: null };
    assert.equal(isEntitlementActive({ ...lifetime, lastVerifiedAt: now - 1000 }, now), true);
    assert.equal(isEntitlementActive({ ...lifetime, lastVerifiedAt: now - OFFLINE_GRACE_MS - 1 }, now), false);
    assert.equal(isEntitlementActive({ ...lifetime, lastVerifiedAt: null }, now), false);
    assert.equal(isEntitlementActive({ ...lifetime, source: 'sandbox', lastVerifiedAt: now }, now), false);
  });

  it('maps the RevenueCat vip entitlement to PaiVate plans', () => {
    const now = Date.UTC(2026, 11, 4, 12, 0, 0);
    const free = entitlementFromStore(null, 'google_play', now);
    assert.deepEqual([free.plan, free.status, free.lastVerifiedAt], ['free', 'none', now]);
    const life = entitlementFromStore(
      { isActive: true, productIdentifier: 'paivate_vip_lifetime', expirationDateMillis: null, periodType: 'NORMAL' },
      'google_play',
      now
    );
    assert.deepEqual([life.plan, life.status, life.expiresAt], ['lifetime', 'active', null]);
    const month = entitlementFromStore(
      { isActive: true, productIdentifier: 'paivate_vip:monthly-base', expirationDateMillis: now + 5000, periodType: 'NORMAL', billingIssueDetectedAtMillis: now },
      'google_play',
      now
    );
    assert.deepEqual([month.plan, month.status, month.expiresAt], ['monthly', 'grace', now + 5000]);
    assert.equal(isEntitlementActive(month, now, true), true);
    const inactive = entitlementFromStore(
      { isActive: false, productIdentifier: 'paivate_vip:monthly-base', expirationDateMillis: now - 1, periodType: 'NORMAL' },
      'google_play',
      now
    );
    assert.equal(inactive.plan, 'free');
  });
});

describe('dailyQuota (1-hour/day free timer & anti-tamper clock rollback)', () => {
  it('unlocks next day with a 0-second tick while locked, offline (BUG-030)', () => {
    const yesterday = new Date(2026, 10, 30, 22, 0, 0).getTime();
    let state = advanceDailyQuota(
      createInitialQuotaState(yesterday),
      DAILY_FREE_LIMIT_SECONDS,
      yesterday + 1000
    );
    assert.equal(isDailyQuotaExceeded(state, false, true), true);
    // Next morning, no server clock: the locked ticker only sends 0 seconds.
    const nextMorning = new Date(2026, 11, 1, 8, 0, 0).getTime();
    state = advanceDailyQuota(state, 0, nextMorning);
    assert.equal(state.usedSeconds, 0);
    assert.equal(isDailyQuotaExceeded(state, false, true), false);
  });

  it('tracks 1-hour usage, triggers 5-min warning once, and locks non-VIP at 3600s', () => {
    const startMs = new Date(2026, 10, 30, 10, 0, 0).getTime();
    let state = createInitialQuotaState(startMs);
    assert.equal(getRemainingSeconds(state, false), DAILY_FREE_LIMIT_SECONDS);
    assert.equal(shouldTriggerFiveMinWarning(state, false, true), false);

    // Advance 55 minutes (3300s) -> 5 minutes remaining
    state = advanceDailyQuota(state, 3300, startMs + 3300 * 1000);
    assert.equal(getRemainingSeconds(state, false), 300);
    assert.equal(shouldTriggerFiveMinWarning(state, false, true), true);
    assert.equal(isDailyQuotaExceeded(state, false, true), false);

    // Mark warning shown -> should not re-trigger same day
    state = { ...state, warningShownForDate: true };
    assert.equal(shouldTriggerFiveMinWarning(state, false, true), false);

    // Advance final 5 minutes -> hits 3600s daily cap
    state = advanceDailyQuota(state, 300, startMs + 3600 * 1000);
    assert.equal(getRemainingSeconds(state, false), 0);
    assert.equal(isDailyQuotaExceeded(state, false, true), true);
    // VIP users are never locked
    assert.equal(isDailyQuotaExceeded(state, true, true), false);
    assert.equal(getRemainingSeconds(state, true), Number.POSITIVE_INFINITY);
  });

  it('blocks backward clock tampering and resets cleanly on legitimate next midnight', () => {
    const day1Ms = new Date(2026, 10, 30, 20, 0, 0).getTime();
    let state = createInitialQuotaState(day1Ms);
    state = advanceDailyQuota(state, 3600, day1Ms + 3600 * 1000);
    assert.equal(isDailyQuotaExceeded(state, false, true), true);

    // Tamper attempt: user sets device clock backward to yesterday!
    const yesterdayMs = new Date(2026, 10, 29, 9, 0, 0).getTime();
    const tampered = advanceDailyQuota(state, 10, yesterdayMs);
    assert.equal(tampered.clockTampered, true);
    assert.equal(tampered.usedSeconds, DAILY_FREE_LIMIT_SECONDS);
    assert.equal(isDailyQuotaExceeded(tampered, false, true), true);

    // Legitimate next day (2026-12-01 00:05) confirmed by server clock -> resets cleanly
    const day2Ms = new Date(2026, 11, 1, 0, 5, 0).getTime();
    const reset = advanceDailyQuota(tampered, 0, day2Ms, day2Ms);
    assert.equal(reset.clockTampered, false);
    assert.equal(reset.usedSeconds, 0);
    assert.equal(isDailyQuotaExceeded(reset, false, true), false);

    assert.equal(formatCountdownHMS(3_661_000), '01:01:01');
    assert.equal(formatRemainingQuotaShort(300, 'th'), '5 นาที');
    assert.equal(formatRemainingQuotaShort(300, 'en'), '5m');
    assert.equal(formatRemainingQuotaShort(300, 'zh'), '5 分钟');
    assert.equal(formatRemainingQuotaShort(0, 'th'), 'หมดเวลาวันนี้');
    assert.equal(formatRemainingQuotaShort(0, 'en'), 'Limit reached');
    assert.equal(formatRemainingQuotaShort(0, 'zh'), '今日已用完');
    assert.equal(formatRemainingQuotaShort(Number.POSITIVE_INFINITY, 'zh'), '不限时');

    // No duplicate "เหลือ / Left / 剩余" prefix once quota hits 0
    assert.equal(formatRemainingQuotaWithPrefix('เหลือ', 300, 'th'), 'เหลือ 5 นาที');
    assert.equal(formatRemainingQuotaWithPrefix('เหลือ', 0, 'th'), 'หมดเวลาวันนี้');
    assert.equal(formatRemainingQuotaWithPrefix('Left', 0, 'en'), 'Limit reached');
    assert.equal(formatRemainingQuotaWithPrefix('剩余', 0, 'zh'), '今日已用完');
    assert.equal(formatRemainingQuotaWithPrefix('เหลือ', Number.POSITIVE_INFINITY, 'th'), 'ไม่จำกัด');
  });
});

describe('withAndroidCompatibility (Android 7–16+ manifest hardening)', () => {
  it('injects cleartext, largeHeap, allowBackup=false, multi-window, API 30+ queries, and optional hardware features', async () => {
    const pluginModule = await import('../plugins/withAndroidCompatibility.js');
    const applyAndroidCompatibility =
      pluginModule.default?.applyAndroidCompatibility ??
      pluginModule.applyAndroidCompatibility;
    assert.equal(typeof applyAndroidCompatibility, 'function');

    const manifest = {
      application: [
        {
          $: { 'android:name': '.MainApplication', 'android:allowBackup': 'true' },
          activity: [
            {
              $: {
                'android:name': '.MainActivity',
                'android:configChanges': 'keyboard|orientation',
              },
            },
          ],
        },
      ],
    };

    applyAndroidCompatibility(manifest, { isStoreBuild: false });

    const appAttrs = manifest.application[0].$;
    assert.equal(appAttrs['android:usesCleartextTraffic'], 'true');
    assert.equal(appAttrs['android:hardwareAccelerated'], 'true');
    assert.equal(appAttrs['android:allowBackup'], 'false');
    assert.equal(appAttrs['android:largeHeap'], 'true');

    const actAttrs = manifest.application[0].activity[0].$;
    assert.equal(actAttrs['android:resizeableActivity'], 'true');
    assert.equal(actAttrs['android:supportsPictureInPicture'], 'true');
    assert.match(actAttrs['android:configChanges'], /density/);
    assert.match(actAttrs['android:configChanges'], /smallestScreenSize/);

    const querySchemes = manifest.queries[0].intent
      .flatMap((i) => i.data || [])
      .map((d) => d.$['android:scheme']);
    assert.ok(querySchemes.includes('google.navigation'));
    assert.ok(querySchemes.includes('geo'));
    assert.ok(querySchemes.includes('tel'));
    assert.ok(querySchemes.includes('line'));

    // No package visibility any more (Split Screen / Maps / GAC removed).
    const queryPkgs = (manifest.queries[0].package ?? []).map((p) => p.$['android:name']);
    assert.ok(!queryPkgs.includes('com.gacmotor.trumpchi.intl'));
    assert.ok(!queryPkgs.includes('com.waze'));

    const features = new Map(
      manifest['uses-feature'].map((f) => [f.$['android:name'], f.$['android:required']])
    );
    assert.equal(features.get('android.hardware.location.gps'), 'false');
    assert.equal(features.get('android.hardware.fingerprint'), 'false');
    assert.equal(features.get('android.hardware.touchscreen'), 'false');

    // PaiVate plays video, so no build may claim it is safe to use while driving.
    assert.ok(!JSON.stringify(manifest).includes('distractionOptimized'));
  });
});

describe('app version consistency (app.json & package.json)', () => {
  it('keeps expo.version and package.json version in sync with valid build numbers', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..');
    const appJson = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
    const pkgJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

    // Owner format: YYYY.MMDD.HHmm (0000.0000.0000)
    assert.match(appJson.expo.version, /^\d{4}\.\d{4}\.\d{4}$/);
    assert.equal(appJson.expo.version, pkgJson.version);
    assert.ok(Number.isInteger(appJson.expo.android.versionCode) && appJson.expo.android.versionCode >= 1);
    assert.match(String(appJson.expo.ios.buildNumber), /^\d+$/);
    assert.ok(Number(appJson.expo.ios.buildNumber) >= 1);

    // Ensure unused transitive Android permissions stay blocked for Play Store hygiene
    const blocked = appJson.expo.android.blockedPermissions ?? [];
    assert.ok(blocked.includes('android.permission.SYSTEM_ALERT_WINDOW'));
    assert.ok(blocked.includes('android.permission.READ_EXTERNAL_STORAGE'));
    assert.ok(blocked.includes('android.permission.WRITE_EXTERNAL_STORAGE'));
  });
});

describe('appCategories (home page = video apps only)', () => {
  it('classifies URLs into video and streaming categories', () => {
    assert.equal(inferAppCategory('https://m.youtube.com'), 'video');
    assert.equal(inferAppCategory('https://www.netflix.com'), 'streaming');
    assert.equal(inferAppCategory('https://wetv.vip'), 'streaming');
    assert.equal(inferAppCategory('https://www.iq.com'), 'streaming');
    assert.equal(inferAppCategory('https://www.viu.com'), 'streaming');
    assert.equal(inferAppCategory('https://my-custom-intranet.local'), 'other');
  });

  it('ships only Chrome and Google Maps as home shortcuts', () => {
    const { general, media } = partitionSpeedDialSections(DEFAULT_CATEGORIZED_SPEED_DIAL);
    assert.deepEqual(
      general.map((item) => item.title),
      ['Chrome', 'Google Maps']
    );
    assert.deepEqual(media, []);
    for (const preset of DEFAULT_CATEGORIZED_SPEED_DIAL) {
      const meta = getSiteIconMeta(preset.url, preset.title);
      assert.ok(
        typeof meta.svgXml === 'string' && meta.svgXml.includes('<svg'),
        `${preset.title} must render a real-reference offline SVG icon`
      );
      assert.equal(meta.label, preset.title.slice(0, 1).toUpperCase());
    }
    const customMeta = getSiteIconMeta('https://my-custom-intranet.local', 'Intranet');
    assert.equal(customMeta.svgXml, null);
    assert.equal(customMeta.label, 'I');
    assert.ok(!DEFAULT_CATEGORIZED_SPEED_DIAL.some((i) => /netflix|gac|waze/i.test(i.url)));
  });

  it('v8 keeps only Chrome, Google Maps and what the user added', () => {
    const own = { id: 'sd_1_abc', title: 'My YouTube', url: 'https://m.youtube.com' };
    const edited = { id: 'sd_viu', title: 'Work', url: 'https://example.com' };
    const next = simplifySpeedDial([
      { id: 'sd_google', title: 'Google', url: 'https://www.google.com' },
      own,
      { id: 'sd_youtube', title: 'YouTube', url: 'https://m.youtube.com' },
      { id: 'sd_chrome', title: 'Chrome', url: 'paivate://open-chrome' },
      edited,
    ]);
    assert.deepEqual(next.map((i) => i.id), ['sd_chrome', 'sd_maps', own.id, edited.id]);
    assert.deepEqual(simplifySpeedDial(next), next);
    const icon = (url) => getSiteIconMeta(url, 'G').svgXml;
    assert.notEqual(icon('https://www.google.com/maps'), icon('https://www.google.com'));
  });

  it('legacy upgrade keeps custom items and adds the current defaults', () => {
    const upgraded = upgradeSpeedDialToCategorized([
      { id: 'u1', title: 'My Company', url: 'https://company.example.com' },
      { id: 'sd_youtube', title: 'YouTube Custom', url: 'https://m.youtube.com' },
    ]);
    assert.equal(upgraded[0].id, 'u1');
    assert.equal(upgraded[1].title, 'YouTube Custom');
    assert.equal(upgraded.filter((i) => i.url.includes('m.youtube.com')).length, 1);
    assert.ok(upgraded.some((i) => i.id === 'sd_maps'));
    assert.ok(!upgraded.some((i) => i.url.includes('netflix.com')));
    assert.ok(!upgraded.some((i) => i.url.includes('waze.com')));
  });
});

describe('withRevenueCatPods (iOS Podfile CocoaPods trunk fix)', () => {
  it('injects RevenueCat and PurchasesHybridCommon git pods idempotently inside target block', async () => {
    const mod = await import('../plugins/withRevenueCatPods.js');
    const patch = mod.default?.patchPodfileForRevenueCat ?? mod.patchPodfileForRevenueCat;
    const sample = "platform :ios, '16.4'\n\ntarget 'PaiVate' do\n  use_expo_modules!\nend\n";
    const once = patch(sample);
    assert.match(once, /pod 'RevenueCat', :git => 'https:\/\/github\.com\/RevenueCat\/purchases-ios\.git', :tag => '5\.106\.0'/);
    assert.match(once, /pod 'PurchasesHybridCommon', :git => 'https:\/\/github\.com\/RevenueCat\/purchases-hybrid-common\.git', :tag => '21\.3\.0'/);
    assert.equal(patch(once), once);
  });
});

describe('now playing media layer (car plan phase 2)', () => {
  const normal = { tabId: 'n1', isPrivate: false };
  const other = { tabId: 'n2', isPrivate: false };
  const priv = { tabId: 'p1', isPrivate: true };
  const msg = (extra = {}) => ({
    type: 'PV_MEDIA_STATE',
    hasMedia: true,
    isPlaying: true,
    title: 'Song A',
    artist: 'Artist',
    album: '',
    artwork: 'https://cdn.example.com/a.jpg',
    duration: 200.4,
    position: 12.6,
    canNext: true,
    canPrevious: false,
    ...extra,
  });

  it('parses and sanitises PV_MEDIA_STATE messages', () => {
    const p = parseMediaStateMessage(msg({ title: '  Song\n  A  ', artwork: 'javascript:alert(1)' }));
    assert.equal(p.title, 'Song A');
    assert.equal(p.artworkUrl, '');
    assert.equal(p.durationSec, 200);
    assert.equal(p.positionSec, 13);
    assert.equal(parseMediaStateMessage(msg({ artwork: 'data:image/png;base64,AAAA' })).artworkUrl, '');
    assert.equal(parseMediaStateMessage(msg({ duration: Infinity })).durationSec, 0);
    assert.equal(parseMediaStateMessage(msg({ title: 'x'.repeat(500) })).title.length, 200);
    assert.equal(parseMediaStateMessage({ type: 'SCROLL' }), null);
    assert.equal(parseMediaStateMessage({ type: 'PV_MEDIA_STATE', hasMedia: 'yes' }), null);
    assert.equal(parseMediaStateMessage(null), null);
    assert.equal(parseMediaStateMessage(msg({ hasMedia: false })).isPlaying, false);
  });

  it('most recent playing tab wins; paused reports from other tabs are ignored', () => {
    let s = reduceMediaState(EMPTY_NOW_PLAYING, normal, parseMediaStateMessage(msg()), 'https://a.com/x', 1);
    assert.equal(s.current.tabId, 'n1');
    const paused = parseMediaStateMessage(msg({ isPlaying: false, title: 'B' }));
    assert.equal(reduceMediaState(s, other, paused, 'https://b.com', 2), s);
    s = reduceMediaState(s, normal, parseMediaStateMessage(msg({ isPlaying: false })), 'https://a.com/x', 3);
    assert.equal(s.current.isPlaying, false);
    s = reduceMediaState(s, other, parseMediaStateMessage(msg({ title: 'B' })), 'https://b.com', 4);
    assert.equal(s.current.tabId, 'n2');
    // "no media" from a tab that is not current changes nothing
    assert.equal(reduceMediaState(s, normal, null, '', 5), s);
    s = reduceMediaState(s, other, null, '', 6);
    assert.equal(s.current, null);
  });

  it('never records Private tabs in recent, and Quick Burn clears a Private player', () => {
    const s = reduceMediaState(EMPTY_NOW_PLAYING, priv, parseMediaStateMessage(msg()), 'https://secret.com', 1);
    assert.equal(s.current.isPrivate, true);
    assert.deepEqual(s.recent, []);
    assert.equal(clearPrivateNowPlaying(s).current, null);
    const n = reduceMediaState(EMPTY_NOW_PLAYING, normal, parseMediaStateMessage(msg()), 'https://a.com', 1);
    assert.equal(clearPrivateNowPlaying(n), n);
  });

  it('recent is deduplicated (ignoring #fragment / trailing slash) and capped', () => {
    const info = (title, pageUrl) => ({ ...parseMediaStateMessage(msg({ title })), tabId: 'n1', isPrivate: false, pageUrl, updatedAt: 0 });
    let r = addRecentMedia([], info('A', 'https://a.com/x/'), 1);
    const same = addRecentMedia(r, info('A', 'https://a.com/x#t=5'), 2);
    assert.equal(same, r);
    r = addRecentMedia(r, info('B', 'https://b.com'), 3);
    r = addRecentMedia(r, info('A', 'https://a.com/x'), 4);
    assert.deepEqual(r.map((i) => i.title), ['A', 'B']);
    // Next song on the same page: one entry, latest title.
    r = addRecentMedia(r, info('A2', 'https://a.com/x'), 5);
    assert.deepEqual(r.map((i) => i.title), ['A2', 'B']);
    for (let i = 0; i < 40; i++) r = addRecentMedia(r, info(`T${i}`, `https://c.com/${i}`), i);
    assert.equal(r.length, MAX_RECENT_MEDIA);
  });

  it('drops the player when its WebView is no longer mounted', () => {
    const s = reduceMediaState(EMPTY_NOW_PLAYING, normal, parseMediaStateMessage(msg()), 'https://a.com', 1);
    assert.equal(pruneNowPlayingTabs(s, ['n1', 'n2']), s);
    assert.equal(pruneNowPlayingTabs(s, ['n2']).current, null);
  });

  it('command JS is whitelisted and syntactically valid', () => {
    for (const cmd of ['play', 'pause', 'toggle', 'next', 'previous']) {
      const js = buildMediaCommandJS(cmd);
      assert.match(js, new RegExp(`__pvMediaCommand\\('${cmd}'\\)`));
      assert.doesNotThrow(() => new Function(js));
    }
    assert.equal(buildMediaCommandJS("play'); alert(1); ('"), 'true;');
    assert.doesNotThrow(() => new Function(MEDIA_REPORT_NOW_JS));
    assert.doesNotThrow(() => new Function(MEDIA_SESSION_BRIDGE_JS));
  });

  // Minimal fake DOM to run the injected bridge for real.
  function runBridge(hostname) {
    const listeners = {};
    const posted = [];
    const video = {
      tagName: 'VIDEO', paused: true, ended: false, duration: 180, currentTime: 0, isConnected: true,
      play() { this.paused = false; return Promise.resolve(); },
      pause() { this.paused = true; },
    };
    const document = {
      title: 'Page title',
      addEventListener(name, fn) { (listeners[name] ||= []).push(fn); },
      querySelectorAll: () => [video],
    };
    const handlers = {};
    const navigator = {
      mediaSession: {
        metadata: { title: 'Track 1', artist: 'Band', album: 'LP', artwork: [{ src: 'https://cdn.example.com/s.jpg' }, { src: 'https://cdn.example.com/l.jpg' }] },
        setActionHandler(action, fn) { handlers[action] = fn; },
      },
    };
    const window = { ReactNativeWebView: { postMessage: (m) => posted.push(JSON.parse(m)) } };
    new Function('window', 'document', 'navigator', 'location', MEDIA_SESSION_BRIDGE_JS)(window, document, navigator, { hostname });
    const fire = (name) => (listeners[name] || []).forEach((fn) => fn({ type: name, target: video }));
    return { window, video, navigator, posted, fire, listeners };
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  it('bridge reports playback and runs play/pause/next commands', async () => {
    const b = runBridge('music.example.com');
    let nextCalls = 0;
    b.navigator.mediaSession.setActionHandler('nexttrack', () => { nextCalls++; });
    b.video.paused = false;
    b.fire('playing');
    await wait(300);
    const last = b.posted.at(-1);
    assert.equal(last.type, 'PV_MEDIA_STATE');
    assert.equal(last.isPlaying, true);
    assert.equal(last.title, 'Track 1');
    assert.equal(last.artwork, 'https://cdn.example.com/l.jpg');
    assert.equal(last.canNext, true);
    // unchanged state within 5 s is not re-posted
    const count = b.posted.length;
    b.fire('timeupdate');
    await wait(300);
    assert.equal(b.posted.length, count);

    b.window.__pvMediaCommand('toggle');
    assert.equal(b.video.paused, true);
    await wait(350);
    assert.equal(b.posted.at(-1).isPlaying, false);
    b.window.__pvMediaCommand('play');
    assert.equal(b.video.paused, false);
    b.window.__pvMediaCommand('next');
    assert.equal(nextCalls, 1);
    b.video.currentTime = 50;
    b.window.__pvMediaCommand('previous');
    assert.equal(b.video.currentTime, 0);
    await wait(350);
  });

  // Android WebView: no mediaSession, and a player that is not in the page.
  function runAndroidBridge(hostname = 'music.example.com') {
    const posted = [];
    class HTMLMediaElement {
      constructor(duration) {
        Object.assign(this, { tagName: 'AUDIO', paused: true, ended: false, duration, currentTime: 0, isConnected: false, src: 'https://cdn.example.com/a.mp3', on: {} });
      }
      addEventListener(name, fn) { (this.on[name] ||= []).push(fn); }
      fire(name) { (this.on[name] || []).forEach((fn) => fn({ type: name, target: this })); }
      play() { this.paused = false; this.fire('playing'); return 'played'; }
      pause() { this.paused = true; this.fire('pause'); }
    }
    const originalPlay = HTMLMediaElement.prototype.play;
    const document = { title: 'Page title', addEventListener() {}, querySelectorAll: () => [] };
    const navigator = {};
    const window = { HTMLMediaElement, ReactNativeWebView: { postMessage: (m) => posted.push(JSON.parse(m)) } };
    new Function('window', 'document', 'navigator', 'location', MEDIA_SESSION_BRIDGE_JS)(window, document, navigator, { hostname });
    return { window, navigator, posted, HTMLMediaElement, originalPlay };
  }

  it('bridge supplies Media Session and finds detached players (BUG-041/042)', async () => {
    const b = runAndroidBridge();
    let nextCalls = 0;
    b.navigator.mediaSession.metadata = new b.window.MediaMetadata({ title: 'Song', artist: 'Singer' });
    b.navigator.mediaSession.setActionHandler('nexttrack', () => { nextCalls++; });
    b.navigator.mediaSession.setPositionState({ duration: 1 });
    const audio = new b.HTMLMediaElement(200);
    assert.equal(audio.play(), 'played');
    await wait(300);
    const last = b.posted.at(-1);
    assert.equal(last.isPlaying, true);
    assert.equal(last.title, 'Song');
    assert.equal(last.artist, 'Singer');
    assert.equal(last.canNext, true);
    assert.equal(last.canPrevious, false);
    b.window.__pvMediaCommand('next');
    assert.equal(nextCalls, 1);
    b.window.__pvMediaCommand('pause');
    assert.equal(audio.paused, true);
    await wait(350);
    assert.equal(b.posted.at(-1).hasMedia, true);
    assert.equal(b.posted.at(-1).isPlaying, false);
    b.window.__pvMediaCommand('play');
    assert.equal(audio.paused, false);
    await wait(350);
  });

  it('bridge ignores short detached sound effects', async () => {
    const b = runAndroidBridge();
    new b.HTMLMediaElement(1).play();
    await wait(300);
    assert.equal(b.posted.some((m) => m.hasMedia), false);
  });

  it('bridge leaves YouTube untouched on Android too', () => {
    const b = runAndroidBridge('m.youtube.com');
    assert.equal(b.navigator.mediaSession, undefined);
    assert.equal(b.window.MediaMetadata, undefined);
    assert.equal(b.HTMLMediaElement.prototype.play, b.originalPlay);
  });

  it('bridge stays off on YouTube pages (owner rule)', () => {
    const b = runBridge('m.youtube.com');
    assert.equal(b.window.__pvMediaCommand, undefined);
    assert.equal(Object.keys(b.listeners).length, 0);
  });
});

describe('Android media session (car plan phase 4)', () => {
  const recentItem = (title, pageUrl) => ({ title, artist: 'A', artworkUrl: '', pageUrl, playedAt: 1 });
  const playing = (extra = {}) => ({
    hasMedia: true, isPlaying: true, title: 'Song', artist: 'A', album: '', artworkUrl: '',
    durationSec: 100, positionSec: 5, canNext: true, canPrevious: false,
    tabId: 't1', isPrivate: false, pageUrl: 'https://a.test/x', updatedAt: 1, ...extra,
  });

  it('uses the address the page reports, not the stale tab address (BUG-045)', () => {
    const payload = parseMediaStateMessage({
      type: 'PV_MEDIA_STATE', hasMedia: true, isPlaying: true, title: 'New', pageUrl: 'https://new.test/p',
    });
    const s = reduceMediaState(EMPTY_NOW_PLAYING, { tabId: 't1', isPrivate: false }, payload, 'https://old.test/', 1);
    assert.equal(s.current.pageUrl, 'https://new.test/p');
    assert.equal(s.recent[0].pageUrl, 'https://new.test/p');
    const snap = buildSessionSnapshot(s.current, s.recent, true);
    assert.equal(snap.track.pageId, snap.recent[0].id);
    const bad = parseMediaStateMessage({
      type: 'PV_MEDIA_STATE', hasMedia: true, isPlaying: true, title: 'X', pageUrl: 'javascript:1',
    });
    assert.equal(bad.pageUrl, '');
  });

  it('never exports a Private player or page addresses', () => {
    const snap = buildSessionSnapshot(playing({ isPrivate: true }), [recentItem('B', 'https://secret.test/b')], true);
    assert.equal(snap.track, null);
    assert.equal(snap.recent.length, 1);
    assert.ok(!JSON.stringify(snap).includes('secret.test'));
    assert.ok(!JSON.stringify(buildSessionSnapshot(playing(), [], true)).includes('a.test'));
  });

  it('exports nothing when background audio is off', () => {
    assert.deepEqual(buildSessionSnapshot(playing(), [recentItem('B', 'https://b.test')], false), { track: null, recent: [] });
  });

  it('track ids are per title, recent ids per page and resolve back', () => {
    const items = [recentItem('One', 'https://a.test/x'), recentItem('One', 'https://b.test/')];
    assert.notEqual(mediaItemId(items[0]), mediaItemId({ ...items[0], title: 'Two' }));
    assert.equal(recentItemId(items[0]), recentItemId({ pageUrl: 'https://a.test/x/#frag' }));
    assert.notEqual(recentItemId(items[0]), recentItemId(items[1]));
    assert.equal(findRecentById(items, recentItemId(items[1])), items[1]);
    assert.equal(findRecentById(items, 'nope'), null);
  });

  it('PLAY_WHEN_READY_JS waits for the new page, then starts it once', () => {
    const run = (window, els, readyState = 'complete') =>
      new Function('window', 'document', `return ${PLAY_WHEN_READY_JS};`)(window, { readyState, querySelectorAll: () => els });
    const el = { paused: true };
    const window = { __pvMediaCommand: () => { el.paused = false; } };
    assert.equal(run({ ...window, __pvLeaving: true }, [el]), false);
    assert.equal(run(window, [el], 'loading'), false);
    assert.equal(run(window, []), false);
    assert.equal(run({}, [el]), false);
    assert.equal(el.paused, true);
    assert.equal(run(window, [el]), false);
    assert.equal(el.paused, false);
    assert.equal(run(window, [el]), true);
  });

  it('manifest: added for sideload, left out of store builds unless opted in', () => {
    assert.equal(isAndroidAutoEnabled({}), true);
    assert.equal(isAndroidAutoEnabled({ EXPO_PUBLIC_PAIVATE_STORE_BUILD: '1' }), false);
    assert.equal(isAndroidAutoEnabled({ EXPO_PUBLIC_PAIVATE_STORE_BUILD: '1', PAIVATE_ANDROID_AUTO: '1' }), true);
    const off = applyAndroidAuto({ application: [{}] }, false);
    assert.deepEqual(off, { application: [{}] });
    const on = applyAndroidAuto(applyAndroidAuto({ application: [{}] }, true), true);
    assert.equal(on.application[0].service.length, 1);
    assert.equal(on.application[0].service[0].$['android:foregroundServiceType'], 'mediaPlayback');
    assert.equal(on.application[0]['meta-data'].length, 2);
    assert.equal(on['uses-permission'].length, 2);
  });

  it('manifest: parked app is opt-in and declared once', () => {
    const make = () => ({ application: [{ $: {}, activity: [{ $: { 'android:name': '.MainActivity' } }] }] });
    assert.equal(isParkedAppEnabled({}), false);
    assert.equal(isParkedAppEnabled({ PAIVATE_PARKED_APP: '1' }), true);
    assert.deepEqual(applyParkedApp(make(), false), make());
    const [app] = applyParkedApp(applyParkedApp(make(), true), true).application;
    assert.equal(app.$['android:appCategory'], 'video');
    assert.equal(app.activity[0]['intent-filter'].length, 1);
  });
});

describe('cast to TV: finding the video on a page', async () => {
  const { buildFindCastVideoJS, castContentType, forPrivateTab, parseCastVideoMessage } =
    await import('../src/core/media/castVideo.ts');

  const video = (props = {}) => ({
    currentSrc: '',
    src: '',
    paused: true,
    currentTime: 0,
    duration: 100,
    poster: '',
    getBoundingClientRect: () => ({ width: 640, height: 360 }),
    querySelectorAll: () => [],
    ...props,
  });

  function find({ videos = [], iframes = [], resources = [] }) {
    const sent = [];
    const window = { ReactNativeWebView: { postMessage: (m) => sent.push(JSON.parse(m)) } };
    const document = {
      title: ' My  film ',
      querySelectorAll: (q) => (q === 'video' ? videos : q === 'iframe' ? iframes : []),
    };
    const performance = { getEntriesByType: () => resources.map((name) => ({ name })) };
    new Function('window', 'document', 'performance', buildFindCastVideoJS('c1'))(
      window, document, performance
    );
    assert.equal(sent.length, 1);
    return parseCastVideoMessage(sent[0], 'c1');
  }

  it('sends a direct file with its position, preferring the playing video', () => {
    const result = find({
      videos: [
        video({ currentSrc: 'https://a.com/big.mp4', getBoundingClientRect: () => ({ width: 1200, height: 700 }) }),
        video({ currentSrc: 'https://a.com/now.webm?x=1', paused: false, currentTime: 42, poster: 'https://a.com/p.jpg' }),
      ],
    });
    assert.deepEqual(result, {
      ok: true,
      video: {
        url: 'https://a.com/now.webm?x=1',
        contentType: 'video/webm',
        title: 'My film',
        artworkUrl: 'https://a.com/p.jpg',
        positionSec: 42,
        isLive: false,
      },
    });
  });

  it('uses the playlist of a streaming player, master playlist first', () => {
    const resources = ['https://a.com/v1/720.m3u8?t=1', 'https://a.com/v1/master.m3u8?t=1', 'https://a.com/x.ts'];
    const result = find({ videos: [video({ currentSrc: 'blob:https://a.com/1', duration: Infinity })], resources });
    assert.equal(result.video.url, 'https://a.com/v1/master.m3u8?t=1');
    assert.equal(result.video.contentType, 'application/x-mpegURL');
    assert.equal(result.video.isLive, true);
  });

  it('explains why a page cannot be cast', () => {
    const frame = { getBoundingClientRect: () => ({ width: 640, height: 360 }) };
    assert.deepEqual(find({}), { ok: false, reason: 'none' });
    assert.deepEqual(find({ iframes: [frame] }), { ok: false, reason: 'iframe' });
    assert.deepEqual(find({ videos: [video({ currentSrc: 'blob:x' })] }), { ok: false, reason: 'unsupported' });
    assert.deepEqual(
      find({ videos: [video({ currentSrc: 'https://a.com/a.mp4', mediaKeys: {} })] }),
      { ok: false, reason: 'drm' }
    );
  });

  it('ignores videos a page sends by itself and unsafe addresses', () => {
    const message = { type: 'PV_CAST_VIDEO', token: 'other', url: 'https://a.com/a.mp4' };
    assert.equal(parseCastVideoMessage(message, 'c1'), null);
    assert.equal(parseCastVideoMessage(message, null), null);
    for (const url of ['file:///etc/hosts', 'javascript:1', 'blob:x', '']) {
      assert.deepEqual(parseCastVideoMessage({ ...message, token: 'c1', url }, 'c1'), {
        ok: false,
        reason: 'unsupported',
      });
    }
    assert.throws(() => buildFindCastVideoJS("x'); alert(1); ('"));
  });

  it('guesses the type and strips private details', () => {
    assert.equal(castContentType('https://a.com/v?id=1', ''), 'video/mp4');
    assert.equal(castContentType('https://a.com/v', 'video/webm; codecs="vp9"'), 'video/webm');
    assert.equal(castContentType('https://a.com/v', 'text/html'), 'video/mp4');
    const kept = forPrivateTab({ url: 'https://a.com/a.mp4', contentType: 'video/mp4', title: 'T', artworkUrl: 'https://a.com/p.jpg', positionSec: 1, isLive: false });
    assert.equal(kept.title + kept.artworkUrl, '');
  });
});

describe('Theme contrast', () => {
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  it('text stays readable (4.5:1) in every theme', () => {
    for (const theme of [LIGHT_NORMAL_THEME, DARK_NORMAL_THEME, PRIVATE_THEME]) {
      const pairs = [
        ['onAccent', 'accent'], ['accent', 'accentSoft'], ['danger', 'dangerSoft'],
        ...['background', 'surface', 'surfaceSecondary'].flatMap((bg) =>
          ['text', 'textSecondary', 'accent', 'danger', 'warning'].map((fg) => [fg, bg])),
      ];
      for (const [fg, bg] of pairs) {
        const value = ratio(theme[fg], theme[bg]);
        assert.ok(value >= 4.5, `${fg} on ${bg} = ${value.toFixed(2)} (dark ${theme.isDark}, private ${theme.isPrivate})`);
      }
    }
  });
});

describe('Owner key', () => {
  it('sha256Hex matches Node crypto for all padding lengths', () => {
    for (const n of [0, 1, 20, 55, 56, 63, 64, 65, 130]) {
      const text = 'aZ9'.repeat(50).slice(0, n);
      assert.equal(sha256Hex(text), createHash('sha256').update(text).digest('hex'));
    }
  });

  it('accepts the right key however it is typed and rejects others', () => {
    const hash = createHash('sha256').update('ABCDE01234FGHJK56789').digest('hex');
    assert.equal(isOwnerKey('ABCDE-01234-FGHJK-56789', hash), true);
    assert.equal(isOwnerKey(' abcde oi234 fghjk 56789 ', hash), true);
    assert.equal(isOwnerKey('ABCDE-01234-FGHJK-5678', hash), false);
    assert.equal(isOwnerKey('ABCDE-01234-FGHJK-56780', hash), false);
    assert.equal(isOwnerKey('', hash), false);
    assert.equal(normalizeOwnerKey('o-i l'), '011');
    assert.match(OWNER_KEY_SHA256, /^[0-9a-f]{64}$/);
  });

  it('sheet check: only an explicit ok unlocks, only over HTTPS to Apps Script', () => {
    assert.equal(parseOwnerKeyReply('{"result":"ok"}'), 'ok');
    assert.equal(parseOwnerKeyReply('{"result":"wrong"}'), 'wrong');
    for (const body of ['{"result":"busy"}', '{"result":true}', 'ok', 'null', '', '<html>ok</html>']) {
      assert.equal(parseOwnerKeyReply(body), 'unavailable');
    }
    assert.equal(isOwnerKeyCheckUrl('https://script.google.com/macros/s/AKfy-c_b1/exec'), true);
    assert.equal(isOwnerKeyCheckUrl('https://script.google.com/a/macros/example.com/s/AKfy/exec'), true);
    assert.equal(isOwnerKeyCheckUrl('http://script.google.com/macros/s/AKfy/exec'), false);
    assert.equal(isOwnerKeyCheckUrl('https://example.com/macros/s/AKfy/exec'), false);
    assert.equal(isOwnerKeyCheckUrl(''), false);
  });

  it('owner unlock never expires, but only in builds that opt in', () => {
    const owner = { plan: 'lifetime', status: 'active', source: 'owner', expiresAt: null, lastVerifiedAt: 0 };
    const now = Date.now();
    assert.equal(isEntitlementActive(owner, now, true, true), true);
    assert.equal(isEntitlementActive(owner, now, true, false), false);
    assert.equal(isEntitlementActive(owner, now), OWNER_KEY_ENABLED);
    assert.equal(needsEntitlementRefresh(owner, now), false);
    assert.equal(OWNER_KEY_ENABLED, process.env.EXPO_PUBLIC_PAIVATE_OWNER_KEY === '1');
  });

  it('only the sideload workflows enable the owner key', async (t) => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..');
    const dir = path.join(root, '.github', 'workflows');
    // The local build cache does not contain the workflows.
    if (!fs.existsSync(dir)) return t.skip('no workflows here');
    const read = (name) => fs.readFileSync(path.join(dir, name), 'utf8');
    assert.match(read('build-android-apk.yml'), /EXPO_PUBLIC_PAIVATE_OWNER_KEY: '1'/);
    assert.match(read('build-ios-ipa.yml'), /EXPO_PUBLIC_PAIVATE_OWNER_KEY: '1'/);
    assert.doesNotMatch(read('build-android-aab.yml'), /OWNER_KEY/);
  });
});

describe('RevenueCat versions', () => {
  it('pins react-native-purchases to the version the iOS pods were chosen for', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..');
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    // A range lets CI install a newer one that needs other pods (BUG-046).
    // When changing it, update the tags in plugins/withRevenueCatPods.js too.
    assert.equal(pkg.dependencies['react-native-purchases'], '12.1.0');
  });
});

describe('navigation', () => {
  it('finds the destination of a Google Maps page, never the map centre', () => {
    const place =
      'https://www.google.com/maps/place/Lumphini+Park/@13.70,100.50,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d13.7314029!4d100.5414052!16zL20';
    assert.deepEqual(parseMapsDestination(place), {
      lat: 13.7314029,
      lng: 100.5414052,
      title: 'Lumphini Park',
    });
    assert.equal(
      parseMapsDestination('https://www.google.com/maps/@13.7563,100.5018,15z'),
      null
    );
    const route = 'https://www.google.com/maps/dir/?api=1&destination=13.5%2C-100.25';
    assert.equal(parseMapsDestination(route)?.lng, -100.25);
    const directions = 'https://www.google.com/maps/dir/a/b/data=!3d1.5!4d2.5!3d3.5!4d4.5';
    assert.equal(parseMapsDestination(directions)?.lat, 3.5);
    assert.equal(parseMapsDestination(''), null);
  });

  it('accepts only real coordinates', () => {
    assert.equal(parseCoordinates('13.7563, 100.5018')?.lat, 13.7563);
    assert.equal(parseCoordinates('113, 100'), null);
    assert.equal(parseCoordinates('Bangkok'), null);
  });

  it('leaves out navigation and location without a Google Maps key', async () => {
    const { default: build } = await import('../app.config.js');
    const names = ['PAIVATE_MAPS_ANDROID_KEY', 'PAIVATE_MAPS_IOS_KEY'];
    const saved = names.map((name) => process.env[name]);
    names.forEach((name) => delete process.env[name]);
    const { readFileSync } = await import('node:fs');
    const base = JSON.parse(
      readFileSync(new URL('../app.json', import.meta.url), 'utf8')
    ).expo;
    const config = build({ config: base });
    process.env.PAIVATE_MAPS_ANDROID_KEY = 'test';
    const withKey = build({ config: base });
    names.forEach((name, i) => {
      if (saved[i] === undefined) delete process.env[name];
      else process.env[name] = saved[i];
    });
    assert.deepEqual(withKey.extra.navigation, { android: true, ios: false });
    assert.ok(
      !withKey.android.blockedPermissions.includes(
        'android.permission.ACCESS_FINE_LOCATION'
      )
    );
    assert.ok(
      withKey.android.blockedPermissions.includes(
        'android.permission.ACCESS_BACKGROUND_LOCATION'
      )
    );
    assert.deepEqual(config.extra.navigation, { android: false, ios: false });
    assert.deepEqual(config.plugins, base.plugins);
    assert.ok(
      config.android.blockedPermissions.includes(
        'android.permission.ACCESS_FINE_LOCATION'
      )
    );
    assert.equal(config.ios.infoPlist.NSLocationWhenInUseUsageDescription, undefined);
  });
});

describe('Google Maps app links', () => {
  const appLink = (target) =>
    `https://maps.app.goo.gl/?apn=com.google.android.apps.maps&link=${encodeURIComponent(target)}&afl=x`;

  it('opens directions in the page', () => {
    const target = 'https://www.google.com/maps/dir//Terminal+21/@13.7,100.5,17z';
    assert.deepEqual(classifyMapsNavigation(appLink(target), 'android'), {
      action: 'load_fallback',
      url: target,
    });
  });

  it('tells the Start button from the Directions button', () => {
    const route = encodeURIComponent('https://www.google.com/maps/dir//Terminal+21/@13.7,100.5,13z');
    const link = (campaign) =>
      `https://maps.app.goo.gl/?utm_campaign=${campaign}&apn=com.google.android.apps.maps&link=${route}`;
    assert.equal(classifyMapsNavigation(link('ml-navnp-dr-aht_2026'), 'android').action, 'prompt_external');
    assert.equal(classifyMapsNavigation(link('ml-adir-aht_2026'), 'android').action, 'load_fallback');
  });

  it('asks before leaving for voice guidance, and ignores other links', () => {
    const start = 'https://www.google.com/maps/dir/?api=1&dir_action=navigate';
    assert.equal(
      classifyMapsNavigation(appLink(start), 'android').action,
      'prompt_external'
    );
    assert.equal(
      classifyMapsNavigation(appLink('https://example.com/'), 'android').action,
      'allow'
    );
    assert.equal(
      classifyMapsNavigation('https://maps.app.goo.gl/AbCd123', 'android').action,
      'allow'
    );
  });
});
