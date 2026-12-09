// Stop on YouTube pages: no ad blocking / forced sound / background play
// there (YouTube ToS, Google Play policy). Kept local (not imported) so the
// Node test runner can load this file; same line as urlHelper.SKIP_ON_YOUTUBE_JS.
const SKIP_ON_YOUTUBE_JS = `if (/(^|\\.)(youtube\\.com|youtu\\.be|youtube-nocookie\\.com)$/i.test(location.hostname)) return;`;

/**
 * Injected before page scripts load when Background Audio & AirPlay is enabled.
 * Prevents web players (e.g. mobile video/podcast sites) from automatically
 * pausing audio when the screen locks or the user switches to CarPlay.
 */
export const BACKGROUND_AUDIO_INJECTED_JS = `
(function() {
  ${SKIP_ON_YOUTUBE_JS}
  if (window.__paivateBgAudioApplied) return;
  window.__paivateBgAudioApplied = true;

  try {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: function() { return false; }
    });
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: function() { return 'visible'; }
    });
    document.hasFocus = function() { return true; };
  } catch (e) {}

  var stopVisibilityEvent = function(event) {
    event.stopImmediatePropagation();
  };

  window.addEventListener('visibilitychange', stopVisibilityEvent, true);
  document.addEventListener('visibilitychange', stopVisibilityEvent, true);
  document.addEventListener('webkitvisibilitychange', stopVisibilityEvent, true);
  window.addEventListener('blur', stopVisibilityEvent, true);
  window.addEventListener('pagehide', stopVisibilityEvent, true);
})();
true;
`;

/**
 * Auto-unmute: sites such as YouTube mobile start autoplayed / next-in-
 * playlist videos MUTED and wait for the user to tap the speaker icon —
 * impractical while driving. Sound is ON by default: a site's own attempt
 * to mute a video (no recent touch) is refused up front, so playback starts
 * with sound; as a fallback, a video that still starts muted is unmuted.
 * A mute within 1.5 s of a touch on this page is the user's choice and is
 * respected until reload.
 */
export const AUTO_UNMUTE_INJECTED_JS = `
(function() {
  ${SKIP_ON_YOUTUBE_JS}
  if (window.__paivateAutoUnmute) return;
  window.__paivateAutoUnmute = true;

  var lastTouchAt = 0;
  var userMuted = false;

  document.addEventListener('touchstart', function() { lastTouchAt = Date.now(); }, { capture: true, passive: true });
  document.addEventListener('click', function() { lastTouchAt = Date.now(); }, true);

  function isUserGesture() { return Date.now() - lastTouchAt < 1500; }

  // Default sound ON: refuse site-initiated mutes on <video>.
  var mutedDesc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'muted');
  if (mutedDesc && mutedDesc.get && mutedDesc.set) {
    Object.defineProperty(HTMLMediaElement.prototype, 'muted', {
      configurable: true,
      enumerable: mutedDesc.enumerable,
      get: mutedDesc.get,
      set: function(value) {
        if (value && this.tagName === 'VIDEO' && !userMuted && !isUserGesture() &&
            !this.__pvUnmuteBlocked) {
          mutedDesc.set.call(this, false);
          // Let the site's player UI re-sync to "unmuted".
          var el = this;
          setTimeout(function() {
            try { el.dispatchEvent(new Event('volumechange')); } catch (e) {}
          }, 0);
          return;
        }
        mutedDesc.set.call(this, value);
      }
    });
  }

  // <video muted> in markup: clear it as soon as loading starts.
  document.addEventListener('loadstart', function(e) {
    var v = e.target;
    if (!v || v.tagName !== 'VIDEO' || userMuted) return;
    // New media on this element: allow one fresh unmute attempt.
    v.__pvUnmuteBlocked = false;
    if (v.hasAttribute('muted')) v.removeAttribute('muted');
    if (mutedDesc && mutedDesc.get.call(v)) mutedDesc.set.call(v, false);
  }, true);

  document.addEventListener('volumechange', function(e) {
    var v = e.target;
    if (!v || v.tagName !== 'VIDEO') return;
    if (Date.now() - lastTouchAt < 1500) userMuted = v.muted;
  }, true);

  function tryUnmute(e) {
    var v = e.target;
    if (!v || v.tagName !== 'VIDEO' || !v.muted || userMuted || v.__pvUnmuteBlocked) return;
    setTimeout(function() {
      if (!v.muted || userMuted || v.paused || v.__pvUnmuteBlocked) return;
      v.muted = false;
      if (v.volume === 0) v.volume = 1;
      // If the OS refuses unmuted playback it pauses the video: go back to
      // muted playback rather than leaving it stopped. Use the ORIGINAL
      // setter (our override above would refuse this mute) and flag the
      // element so 'playing' does not retry the unmute in a loop (BUG-015).
      setTimeout(function() {
        if (v.paused) {
          v.__pvUnmuteBlocked = true;
          if (mutedDesc && mutedDesc.set) { mutedDesc.set.call(v, true); } else { v.muted = true; }
          var p = v.play();
          if (p && p.catch) p.catch(function() {});
        }
      }, 400);
    }, 300);
  }

  document.addEventListener('playing', tryUnmute, true);
})();
true;
`;
