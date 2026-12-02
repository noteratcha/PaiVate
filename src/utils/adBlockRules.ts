// Stop on YouTube pages: no ad blocking / forced sound / background play
// there (YouTube ToS, Google Play policy). Kept local (not imported) so the
// Node test runner can load this file; same line as urlHelper.SKIP_ON_YOUTUBE_JS.
const SKIP_ON_YOUTUBE_JS = `if (/(^|\\.)(youtube\\.com|youtu\\.be|youtube-nocookie\\.com)$/i.test(location.hostname)) return;`;

/**
 * Lightweight domain-level Ad & Tracker blocker + cosmetic CSS/JS rules.
 */

const BLOCKED_DOMAINS: ReadonlySet<string> = new Set([
  'doubleclick.net',
  'googlesyndication.com',
  'googleadservices.com',
  'google-analytics.com',
  'googletagmanager.com',
  'googletagservices.com',
  'pagead2.googlesyndication.com',
  'adservice.google.com',
  'adnxs.com',
  'adsrvr.org',
  'amazon-adsystem.com',
  'criteo.com',
  'criteo.net',
  'outbrain.com',
  'taboola.com',
  'pubmatic.com',
  'rubiconproject.com',
  'openx.net',
  'casalemedia.com',
  'scorecardresearch.com',
  'quantserve.com',
  'hotjar.com',
  'mixpanel.com',
  'segment.io',
  'amplitude.com',
  'popads.net',
  'popcash.net',
  'propellerads.com',
  'exoclick.com',
  'mgid.com',
  'revcontent.com',
  'ads.twitter.com',
  'analytics.tiktok.com',
  'ad.doubleclick.net',
  'pixel.facebook.com',
  'an.facebook.com',
  'ads.yahoo.com',
  'adcolony.com',
  'applovin.com',
  'unityads.unity3d.com',
]);

export function shouldBlockRequest(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    const hostname = parsed.hostname.toLowerCase();

    if (BLOCKED_DOMAINS.has(hostname)) {
      return true;
    }

    // Check parent domains (e.g. sub.doubleclick.net -> doubleclick.net)
    const parts = hostname.split('.');
    for (let i = 1; i < parts.length - 1; i += 1) {
      const candidate = parts.slice(i).join('.');
      if (BLOCKED_DOMAINS.has(candidate)) {
        return true;
      }
    }

    return false;
  } catch {
    return false;
  }
}

export const AD_BLOCK_INJECTED_JS = `
(function() {
  ${SKIP_ON_YOUTUBE_JS}
  if (window.__paivateAdBlockApplied) return;
  window.__paivateAdBlockApplied = true;

  var styleId = '__paivate_adblock_style';
  if (!document.getElementById(styleId)) {
    var style = document.createElement('style');
    style.id = styleId;
    style.textContent = [
      'ins.adsbygoogle',
      '[id^="google_ads_"]',
      '[id^="div-gpt-ad"]',
      '[data-ad-slot]',
      '[data-google-query-id]',
      '.adsbygoogle',
      '.ad-banner',
      '.ad-container',
      '.ad-wrapper',
      '.adsbox',
      '.sponsored-ad',
      '.taboola-widget',
      '#taboola-below-article-thumbnails',
      '.OUTBRAIN',
      'iframe[src*="doubleclick.net"]',
      'iframe[src*="googlesyndication.com"]'
    ].join(',') + ' { display: none !important; visibility: hidden !important; height: 0 !important; min-height: 0 !important; overflow: hidden !important; }';
    (document.head || document.documentElement).appendChild(style);
  }
})();
true;
`;

/**
 * Script injected into WebView to report vertical scroll direction
 * for smooth auto-hiding of the Address Bar and Bottom Toolbar.
 */
export const SCROLL_DETECTION_INJECTED_JS = `
(function() {
  if (window.__paivateScrollApplied) return;
  window.__paivateScrollApplied = true;
  var lastY = 0;
  var ticking = false;

  window.addEventListener('scroll', function() {
    if (!ticking) {
      window.requestAnimationFrame(function() {
        var currentY = window.scrollY || document.documentElement.scrollTop || 0;
        var delta = currentY - lastY;
        if (Math.abs(delta) > 12) {
          var direction = delta > 0 && currentY > 60 ? 'down' : 'up';
          if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'SCROLL',
              direction: direction,
              y: currentY
            }));
          }
          lastY = currentY;
        } else if (currentY <= 10 && lastY > 10) {
          if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'SCROLL',
              direction: 'up',
              y: currentY
            }));
          }
          lastY = currentY;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();
true;
`;
