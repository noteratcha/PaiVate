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

export const PAGE_TEXT_ZOOM_STEPS: readonly number[] = [85, 100, 115, 130, 150];
export const DEFAULT_PAGE_TEXT_ZOOM = 100;

export function clampPageTextZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return DEFAULT_PAGE_TEXT_ZOOM;
  return Math.max(75, Math.min(150, Math.round(zoom)));
}

export function getNextPageTextZoom(current: number): number {
  const clamped = clampPageTextZoom(current);
  const next = PAGE_TEXT_ZOOM_STEPS.find((step) => step > clamped);
  return next ?? PAGE_TEXT_ZOOM_STEPS[0];
}

export function stepPageTextZoom(current: number, delta: -1 | 1): number {
  const clamped = clampPageTextZoom(current);
  let nearestIdx = 0;
  let bestDiff = Infinity;
  PAGE_TEXT_ZOOM_STEPS.forEach((step, idx) => {
    const diff = Math.abs(step - clamped);
    if (diff < bestDiff) {
      bestDiff = diff;
      nearestIdx = idx;
    }
  });
  const targetIdx = Math.max(
    0,
    Math.min(PAGE_TEXT_ZOOM_STEPS.length - 1, nearestIdx + delta)
  );
  return PAGE_TEXT_ZOOM_STEPS[targetIdx];
}

/**
 * Applies readable text/page zoom inside the WebView (CBrowser-style กก / Aa).
 * Resets cleanly to browser defaults when zoom === 100.
 */
export function buildPageTextZoomJS(zoomPercent: number): string {
  const clamped = clampPageTextZoom(zoomPercent);
  const ratio = (clamped / 100).toFixed(2);
  return `(function () {
  try {
    var root = document.documentElement;
    if (!root) return;
    if (${clamped} === 100) {
      root.style.webkitTextSizeAdjust = '';
      root.style.zoom = '';
    } else {
      root.style.webkitTextSizeAdjust = '${clamped}%';
      root.style.zoom = '${ratio}';
    }
  } catch (e) {}
})();
true;`;
}

/**
 * Quick Video Mode trigger (CBrowser-style ▶ button): finds the largest visible
 * HTML5 <video> on the current page, ensures playback starts, and requests
 * video fullscreen (or PiP fallback) in one tap.
 */
export const TRIGGER_VIDEO_FOCUS_JS = `(function () {
  try {
    var videos = Array.prototype.slice.call(document.querySelectorAll('video'));
    if (!videos.length) return;
    var best = null;
    var bestArea = -1;
    for (var i = 0; i < videos.length; i++) {
      var v = videos[i];
      var rect = v.getBoundingClientRect();
      var area = rect.width * rect.height;
      if (area > bestArea) {
        bestArea = area;
        best = v;
      }
    }
    if (!best) best = videos[0];
    if (best.paused) {
      try { best.play(); } catch (e) {}
    }
    if (document.fullscreenElement) {
      try { document.exitFullscreen(); } catch (e) {}
      return;
    }
    if (typeof best.requestFullscreen === 'function') {
      best.requestFullscreen().catch(function () {
        if (typeof best.webkitEnterFullscreen === 'function') {
          try { best.webkitEnterFullscreen(); } catch (err) {}
        }
      });
    } else if (typeof best.webkitEnterFullscreen === 'function') {
      try { best.webkitEnterFullscreen(); } catch (e) {}
    } else if (typeof best.requestPictureInPicture === 'function') {
      try { best.requestPictureInPicture(); } catch (e) {}
    }
  } catch (e) {}
})();
true;`;
