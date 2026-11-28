/**
 * Injected into the Split Screen Google Maps pane.
 *
 * Google Maps web on iPhone repeatedly shows an "Upgrade to the Google Maps
 * app" sheet ("อัปเกรดเป็น Google Maps ที่เก่งกว่าเดิม") whose primary
 * button hands off to the native app (blocked in PaiVate anyway). This
 * script watches the DOM and taps the "stay on web" button for the user.
 *
 * Safety: only clicks an element whose visible text EXACTLY matches one of
 * the known labels AND whose surrounding dialog mentions "Google Maps".
 * Posts `{ type: 'MAPS_PROMPT_DISMISSED', label }` for diagnostics.
 */
const STAY_ON_WEB_LABELS = [
  'กลับไปที่เว็บ',
  'ใช้เว็บต่อ',
  'อยู่ในเว็บต่อ',
  'ไม่ใช่ตอนนี้',
  'Go back to web',
  'Back to web',
  'Stay on web',
  'Use web',
  'Keep using web',
  'Not now',
];

export const MAPS_DISMISS_APP_PROMPT_JS = `(function () {
  if (window.__pvMapsPromptGuard) { return; }
  window.__pvMapsPromptGuard = true;

  var LABELS = ${JSON.stringify(STAY_ON_WEB_LABELS)};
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
