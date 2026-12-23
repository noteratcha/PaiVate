/**
 * Google Maps helpers for Split Screen (both Pane 1 and Pane 2):
 *
 * 1. Pure URL classification & Android `intent://` parser so browsing /
 *    viewing directions on Android stays smoothly inside the web pane via
 *    `S.browser_fallback_url` instead of firing false-positive alerts, while
 *    explicit Turn-by-Turn "Start" navigation lets the user choose whether to
 *    stay in Split Screen or hand off to the native Google Maps app.
 * 2. Injected DOM guard (`MAPS_DISMISS_APP_PROMPT_JS`) that auto-dismisses the
 *    "Upgrade to the Google Maps app" sheet and hides the small top "Open app"
 *    pill button without ever hiding map containers (BUG-010).
 */

export const DEFAULT_SPLIT_PRIMARY_URL = 'https://www.google.com/maps';

export interface ParsedAndroidIntent {
  rawPath: string;
  scheme: string | null;
  packageName: string | null;
  fallbackUrl: string | null;
  reconstructedUrl: string | null;
}

export type MapsNavigationDecision =
  | { action: 'allow' }
  | { action: 'load_fallback'; url: string }
  | { action: 'prompt_external'; externalUrl: string; fallbackUrl: string | null };

const GOOGLE_MAPS_URL_PATTERN =
  /^https?:\/\/((www|m|maps)\.)?google\.[a-z.]+\/maps(\/|\?|$)|^https?:\/\/maps\.google\.[a-z.]+(\/|\?|$)|^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)\//i;

const MAPS_EXPLICIT_NAV_PATTERNS: readonly RegExp[] = [
  /[?&]dir_action=navigate(&|$)/i,
  /[?&](nav|navigate)=1(&|$)/i,
  /comgooglemapsurl/i,
  /^https?:\/\/(apps|itunes)\.apple\.com\//i,
  /^https?:\/\/play\.google\.com\/store\//i,
  /^https?:\/\/(www\.)?google\.[a-z.]+\/maps\/(app|download)/i,
];

const MAPS_NAV_SCHEMES = new Set([
  'google.navigation',
  'comgooglemaps',
  'comgooglemapsurl',
  'comgooglemaps-x-callback',
  'geo',
]);

export function isGoogleMapsUrl(url: string): boolean {
  if (!url) return false;
  return GOOGLE_MAPS_URL_PATTERN.test(url.trim());
}

function isHttpUrl(url: string | null | undefined): url is string {
  return Boolean(url && /^https?:\/\//i.test(url));
}

function isExplicitMapsHandoffUrl(url: string): boolean {
  return MAPS_EXPLICIT_NAV_PATTERNS.some((pattern) => pattern.test(url));
}

/**
 * Parses an Android `intent://...#Intent;...;end` URI into its components.
 * Returns `null` for non-intent URLs.
 */
export function parseAndroidIntentUrl(url: string): ParsedAndroidIntent | null {
  if (!/^intent:\/\//i.test(url)) return null;

  const hashIdx = url.indexOf('#Intent;');
  const rawPath =
    hashIdx === -1 ? url.slice('intent://'.length) : url.slice('intent://'.length, hashIdx);
  const metadata = hashIdx === -1 ? '' : url.slice(hashIdx + '#Intent;'.length);

  let scheme: string | null = null;
  let packageName: string | null = null;
  let fallbackUrl: string | null = null;

  for (const part of metadata.split(';')) {
    if (!part || part === 'end') continue;
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx);
    const value = part.slice(eqIdx + 1);
    if (key === 'scheme' && value) {
      scheme = value.toLowerCase();
    } else if (key === 'package' && value) {
      packageName = value;
    } else if (key === 'S.browser_fallback_url' && value) {
      try {
        const decoded = decodeURIComponent(value);
        if (isHttpUrl(decoded)) {
          fallbackUrl = decoded;
        }
      } catch {
        // Ignore malformed fallback URI encoding
      }
    }
  }

  let reconstructedUrl: string | null = null;
  if (scheme && rawPath) {
    if (scheme === 'http' || scheme === 'https') {
      reconstructedUrl = `${scheme}://${rawPath}`;
    } else if (scheme === 'google.navigation' || scheme === 'geo') {
      const normalizedBody = rawPath.replace(/^\/+/, '');
      reconstructedUrl = `${scheme}:${normalizedBody}`;
    } else {
      reconstructedUrl = `${scheme}://${rawPath}`;
    }
  }

  return {
    rawPath,
    scheme,
    packageName,
    fallbackUrl,
    reconstructedUrl,
  };
}

/** The web page inside a Google Maps "open in app" link, or null. */
export function getMapsAppLinkTarget(url: string): string | null {
  if (!/^https?:\/\/maps\.app\.goo\.gl\/?\?/i.test(url)) return null;
  const value = /[?&]link=([^&#]+)/.exec(url)?.[1];
  if (!value) return null;
  try {
    const target = decodeURIComponent(value);
    return isGoogleMapsUrl(target) ? target : null;
  } catch {
    return null;
  }
}

/**
 * Decides how a Split Screen Maps pane should handle a navigation request:
 * - Normal web URLs: `'allow'`
 * - Android `intent://` for viewing places/directions (with an HTTP fallback
 *   or HTTPS target and NOT explicit turn-by-turn start): `'load_fallback'`
 *   so Android users can browse routes smoothly without popups.
 * - Explicit "Start" voice navigation / native Maps schemes / Store links:
 *   `'prompt_external'` with a clean `externalUrl` that `Linking.openURL` can
 *   actually launch if the user chooses to open the native Google Maps app.
 */
export function classifyMapsNavigation(
  url: string,
  platform: 'android' | 'ios'
): MapsNavigationDecision {
  const trimmed = url.trim();
  if (!trimmed) return { action: 'allow' };

  // 1. Android `intent://` links
  const intent = parseAndroidIntentUrl(trimmed);
  if (intent) {
    const schemeIsNav = Boolean(intent.scheme && MAPS_NAV_SCHEMES.has(intent.scheme));
    const webCandidate =
      intent.fallbackUrl ??
      (isHttpUrl(intent.reconstructedUrl) ? intent.reconstructedUrl : null);

    const isExplicitNav =
      schemeIsNav ||
      (intent.reconstructedUrl ? isExplicitMapsHandoffUrl(intent.reconstructedUrl) : false) ||
      (intent.fallbackUrl ? isExplicitMapsHandoffUrl(intent.fallbackUrl) : false);

    // Non-navigation intent (e.g. tapping Directions / a place card on Android):
    // keep the user smoothly in the web pane by loading the web URL instead.
    if (!isExplicitNav && webCandidate && !isExplicitMapsHandoffUrl(webCandidate)) {
      return { action: 'load_fallback', url: webCandidate };
    }

    // Explicit voice navigation / Start button: pick an openable external URL
    // for Linking.openURL (raw `intent://` often fails in RN Linking).
    const externalUrl =
      platform === 'android'
        ? intent.reconstructedUrl ?? webCandidate ?? trimmed
        : webCandidate ?? intent.reconstructedUrl ?? trimmed;

    return {
      action: 'prompt_external',
      externalUrl,
      fallbackUrl: webCandidate,
    };
  }

  // 2. Non-web custom schemes (google.navigation:, comgooglemaps://, geo:, etc.)
  const isWebUrl = /^(https?:|about:|blob:|data:)/i.test(trimmed);
  if (!isWebUrl) {
    return {
      action: 'prompt_external',
      externalUrl: trimmed,
      fallbackUrl: null,
    };
  }

  // `maps.app.goo.gl/?link=...` opens the Maps app. Its `link` is the normal web
  // page: show that one, unless it asks for voice guidance.
  const appLinkTarget = getMapsAppLinkTarget(trimmed);
  if (appLinkTarget) {
    // Start and Directions both point at a /maps/dir/ page; only Google's own
    // campaign name (ml-nav… / ml-adir…) tells them apart.
    const isStart =
      isExplicitMapsHandoffUrl(appLinkTarget) || /[?&](?:utm_campaign|pcampaignid)=ml-nav/i.test(trimmed);
    return isStart
      ? { action: 'prompt_external', externalUrl: appLinkTarget, fallbackUrl: null }
      : { action: 'load_fallback', url: appLinkTarget };
  }

  // 3. Explicit HTTPS hand-off URLs ("Start" button / App Store / Play Store)
  if (isExplicitMapsHandoffUrl(trimmed)) {
    return {
      action: 'prompt_external',
      externalUrl: trimmed,
      fallbackUrl: null,
    };
  }

  return { action: 'allow' };
}

const STAY_ON_WEB_LABELS = [
  'กลับไปที่เว็บ',
  'ใช้เว็บต่อ',
  'ใช้เว็บต่อไป',
  'ดำเนินการต่อในเว็บ',
  'อยู่ในเว็บต่อ',
  'ไม่ใช่ตอนนี้',
  'Go back to web',
  'Back to web',
  'Stay on web',
  'Use web',
  'Use web version',
  'Keep using web',
  'Continue on web',
  'Not now',
  '继续使用网页版',
  '继续使用网页',
  '返回网页版',
  '暂不',
  '以后再说',
  '不用了',
];

const OPEN_APP_PILL_LABELS = [
  'เปิดแอป',
  'ใช้แอป',
  'Open app',
  'Use app',
  'Use the app',
  '打开应用',
  '打开 App',
  '使用应用',
];

export const MAPS_DISMISS_APP_PROMPT_JS = `(function () {
  if (window.__pvMapsPromptGuard) { return; }
  window.__pvMapsPromptGuard = true;

  var LABELS = ${JSON.stringify(STAY_ON_WEB_LABELS)};
  var OPEN_APP_LABELS = ${JSON.stringify(OPEN_APP_PILL_LABELS)};
  var CLICKABLE = 'button, a, [role="button"], [jsaction], [tabindex], [onclick]';
  var lastClickAt = 0;
  var lastReport = '';

  function post(type, extra) {
    try {
      var msg = { type: type, frame: window === window.top ? 'top' : 'iframe' };
      for (var k in extra) { msg[k] = extra[k]; }
      window.ReactNativeWebView.postMessage(JSON.stringify(msg));
    } catch (e) {}
  }

  function norm(text) {
    return (text || '').replace(/\\s+/g, ' ').trim();
  }

  function dialogMentionsMaps(el) {
    var node = el;
    for (var depth = 0; node && depth < 10; depth++) {
      if (/Google\\s*Maps/i.test(node.textContent || '')) { return true; }
      node = node.parentElement;
    }
    return false;
  }

  // Hide only the small top-right "Open app" / "เปิดแอป" pill button so users
  // don't accidentally trigger app-handoff prompts. Never hides containers.
  function hideTopOpenAppButton() {
    try {
      var candidates = document.querySelectorAll('button, a, [role="button"]');
      for (var i = 0; i < candidates.length; i++) {
        var el = candidates[i];
        if (el.__pvHiddenOpenApp) { continue; }
        var label = norm(el.textContent);
        if (OPEN_APP_LABELS.indexOf(label) === -1) { continue; }
        var r = el.getBoundingClientRect();
        if (r.top >= 0 && r.top <= 90 && r.width > 0 && r.width <= 180 && r.height > 0 && r.height <= 56) {
          el.__pvHiddenOpenApp = true;
          el.style.setProperty('display', 'none', 'important');
        }
      }
    } catch (e) {}
  }

  // Google's "Open app" strip above the map. Without its button only a dark
  // empty bar is left, so remove it and give the space back to the map.
  function hidePromoStrip() {
    try {
      var strip = document.querySelector('.ml-persistent-promo-banner');
      if (!strip || strip.offsetHeight > 90) { return; }
      var app = document.querySelector('.ml-app-container');
      strip.style.setProperty('display', 'none', 'important');
      if (app && parseFloat(app.style.top) > 0) {
        app.style.setProperty('top', '0px', 'important');
        window.dispatchEvent(new Event('resize'));
      }
    } catch (e) {}
  }

  // Collect elements (any tag, incl. open shadow roots) whose own text is
  // exactly one of the labels.
  function findLabelElements(root, out) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    var node = walker.currentNode;
    while (node) {
      if (node.shadowRoot) { findLabelElements(node.shadowRoot, out); }
      if (node.childElementCount <= 3) {
        var label = norm(node.textContent);
        if (label.length <= 30 && LABELS.indexOf(label) !== -1) { out.push({ el: node, label: label }); }
      }
      node = walker.nextNode();
    }
    return out;
  }

  var attempts = 0;

  // Full touch/pointer/mouse sequence at the element's centre (Google's
  // handlers often listen to pointer/touch events, not just click).
  function tapLikeUser(el, rect) {
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var base = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, view: window };
    function fire(Ctor, type, extra) {
      try {
        var init = {};
        for (var k in base) { init[k] = base[k]; }
        for (var j in extra || {}) { init[j] = extra[j]; }
        el.dispatchEvent(new Ctor(type, init));
      } catch (e) {}
    }
    var P = window.PointerEvent || MouseEvent;
    fire(P, 'pointerdown', { pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1 });
    try {
      var touch = new Touch({ identifier: 1, target: el, clientX: x, clientY: y, pageX: x, pageY: y });
      el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [touch], targetTouches: [touch], changedTouches: [touch] }));
      el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], targetTouches: [], changedTouches: [touch] }));
    } catch (e) {}
    fire(P, 'pointerup', { pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0, buttons: 0 });
    fire(MouseEvent, 'mousedown', { button: 0, buttons: 1 });
    fire(MouseEvent, 'mouseup', { button: 0, buttons: 0 });
    fire(MouseEvent, 'click', { button: 0, detail: 1 });
  }

  // Fallback: hide ONLY the prompt card — the smallest ancestor of the
  // label that also contains the "Google Maps" title — and only if it is
  // clearly a card (< 60% of the viewport). Never hide large containers:
  // that blanks the whole map (BUG-010).
  function hidePrompt(labelEl) {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var viewportArea = vw * vh;
    var card = null;
    var node = labelEl.parentElement;
    for (var depth = 0; node && node !== document.body && depth < 12; depth++) {
      if (/Google\\s*Maps/i.test(node.textContent || '')) { card = node; break; }
      node = node.parentElement;
    }
    if (!card) {
      post('MAPS_PROMPT_DEBUG', { note: 'hide skipped: no card with Google Maps title' });
      return;
    }
    var cr = card.getBoundingClientRect();
    if (cr.width * cr.height > viewportArea * 0.6) {
      post('MAPS_PROMPT_DEBUG', { note: 'hide skipped: card too large', w: Math.round(cr.width), h: Math.round(cr.height) });
      return;
    }
    card.style.setProperty('display', 'none', 'important');

    // Dimming scrim: a full-viewport, text-free layer whose background is
    // SEMI-transparent (0 < alpha < 1). Opaque layers (e.g. the map) are
    // never touched.
    var hiddenScrims = 0;
    var all = document.querySelectorAll('body *');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el === card || el.contains(card)) { continue; }
      var s = getComputedStyle(el);
      if ((s.position !== 'fixed' && s.position !== 'absolute') || s.display === 'none') { continue; }
      var r = el.getBoundingClientRect();
      if (r.width < vw * 0.9 || r.height < vh * 0.9) { continue; }
      if (el.childElementCount > 0 || (el.textContent || '').trim()) { continue; }
      var m = /rgba\\(\\s*\\d+\\s*,\\s*\\d+\\s*,\\s*\\d+\\s*,\\s*([0-9.]+)\\s*\\)/.exec(s.backgroundColor || '');
      if (!m) { continue; }
      var alpha = parseFloat(m[1]);
      if (!(alpha > 0 && alpha < 1)) { continue; }
      el.style.setProperty('display', 'none', 'important');
      hiddenScrims += 1;
    }
    post('MAPS_PROMPT_HIDDEN', {
      card: card.tagName + ' ' + Math.round(cr.width) + 'x' + Math.round(cr.height),
      scrims: hiddenScrims
    });
  }

  function scan() {
    hideTopOpenAppButton();
    hidePromoStrip();
    if (Date.now() - lastClickAt < 1500) { return; }
    var body = document.body;
    if (!body) { return; }
    var promptVisible = /Google\\s*Maps/i.test(body.innerText || '') &&
      /(อัปเกรด|Upgrade|แอป|app)/i.test(body.innerText || '');
    var found = findLabelElements(body, []);
    if (!found.length) {
      attempts = 0;
      if (promptVisible && lastReport !== 'nolabel') {
        lastReport = 'nolabel';
        post('MAPS_PROMPT_DEBUG', { note: 'prompt-like text but no stay-on-web label found' });
      }
      return;
    }
    for (var i = 0; i < found.length; i++) {
      var target = found[i].el.closest ? (found[i].el.closest(CLICKABLE) || found[i].el) : found[i].el;
      if (!dialogMentionsMaps(target)) {
        if (lastReport !== 'nomaps') {
          lastReport = 'nomaps';
          post('MAPS_PROMPT_DEBUG', { note: 'label without Google Maps context', label: found[i].label });
        }
        continue;
      }
      var rect = target.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) { continue; }
      lastClickAt = Date.now();
      lastReport = '';
      attempts += 1;
      if (attempts <= 2) {
        tapLikeUser(target, rect);
        post('MAPS_PROMPT_DISMISSED', {
          label: found[i].label,
          attempt: attempts,
          tag: target.tagName + (target.getAttribute('role') ? '[role=' + target.getAttribute('role') + ']' : '')
        });
      } else {
        // Google ignores synthetic taps here: hide the sheet + its scrim.
        hidePrompt(target);
      }
      return;
    }
  }

  var pending = false;
  function schedule() {
    if (pending) { return; }
    pending = true;
    setTimeout(function () { pending = false; scan(); }, 250);
  }

  try {
    new MutationObserver(schedule).observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  } catch (e) {}
  setInterval(scan, 2000);
  post('MAPS_PROMPT_GUARD', { note: 'installed', url: location.href });
  schedule();
})();
true;`;
