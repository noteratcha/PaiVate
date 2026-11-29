/**
 * Scroll the page to the top after the FIRST load of a WebView (app launch,
 * tab switch, desktop/mobile toggle), so e.g. the YouTube player is in view
 * and ready to play instead of a restored scroll position further down.
 *
 * Sites (YouTube is an SPA) render late and may restore their own scroll
 * position, so the scroll is repeated a few times — but it stops as soon as
 * the user touches the page, so it never fights the user's own scrolling.
 */
export const SCROLL_TO_TOP_ON_OPEN_JS = `(function () {
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  var userTouched = false;
  var stop = function () { userTouched = true; };
  document.addEventListener('touchstart', stop, { capture: true, passive: true, once: true });
  document.addEventListener('wheel', stop, { capture: true, passive: true, once: true });
  [0, 300, 900, 1800, 3000].forEach(function (ms) {
    setTimeout(function () {
      if (userTouched) { return; }
      if (window.scrollY > 0 || document.documentElement.scrollTop > 0) {
        window.scrollTo(0, 0);
      }
    }, ms);
  });
})();
true;`;
