/**
 * Injected before page scripts load when Background Audio & AirPlay is enabled.
 * Prevents web players (e.g. mobile video/podcast sites) from automatically
 * pausing audio when the screen locks or the user switches to CarPlay.
 */
export const BACKGROUND_AUDIO_INJECTED_JS = `
(function() {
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
  } catch (e) {}

  var stopVisibilityEvent = function(event) {
    event.stopImmediatePropagation();
  };

  window.addEventListener('visibilitychange', stopVisibilityEvent, true);
  document.addEventListener('visibilitychange', stopVisibilityEvent, true);
  document.addEventListener('webkitvisibilitychange', stopVisibilityEvent, true);
})();
true;
`;
