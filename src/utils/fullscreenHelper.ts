/**
 * Contained ("pseudo") fullscreen for Split Screen.
 *
 * On iPhone, a site's fullscreen button (e.g. YouTube) calls
 * `video.webkitEnterFullscreen()` / `element.requestFullscreen()`, which opens
 * the native iOS player over the WHOLE screen. While containment is on, this
 * script intercepts those APIs and instead makes the player fill only the
 * WebView (= its own split pane), emulating the Fullscreen API so the site's
 * own UI (exit button, state) keeps working. It posts
 * `{ type: 'PSEUDO_FULLSCREEN', active }` so the app can hide that pane's bars.
 *
 * Toggle at runtime with `window.__pvSetContainFs(true|false)`.
 */
export function getContainFullscreenJS(
  initialContain: boolean,
  debug = false
): string {
  return `(function () {
  if (window.__pvFsInstalled) { return; }
  window.__pvFsInstalled = true;
  window.__pvContainFs = ${initialContain ? 'true' : 'false'};

  var current = null;
  var STYLE_ID = '__pv_fs_style';

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) { return; }
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent =
      '.__pv-fs{position:fixed!important;top:0!important;left:0!important;' +
      'right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;' +
      'max-width:none!important;max-height:none!important;margin:0!important;' +
      'z-index:2147483647!important;background:#000!important;transform:none!important;}' +
      '.__pv-fs .html5-video-container,.__pv-fs #player,.__pv-fs .player-size,.__pv-fs .html5-video-player{' +
      'position:absolute!important;top:0!important;left:0!important;width:100%!important;' +
      'height:100%!important;padding:0!important;margin:0!important;transform:none!important;}' +
      '.__pv-fs video{position:absolute!important;top:0!important;left:0!important;' +
      'width:100%!important;height:100%!important;object-fit:contain!important;' +
      'transform:none!important;visibility:visible!important;opacity:1!important;}' +
      'html.__pv-fs-lock,html.__pv-fs-lock body{overflow:hidden!important;}' +
      '.__pv-fs-anc{transform:none!important;filter:none!important;perspective:none!important;' +
      'contain:none!important;will-change:auto!important;backdrop-filter:none!important;' +
      'z-index:2147483646!important;}';
    (document.head || document.documentElement).appendChild(st);
  }

  function post(active) {
    try {
      window.ReactNativeWebView.postMessage(
        JSON.stringify({ type: 'PSEUDO_FULLSCREEN', active: active })
      );
    } catch (e) {}
  }

  function dbg(msg) {
    if (!${debug ? 'true' : 'false'}) { return; }
    try {
      window.ReactNativeWebView.postMessage(
        JSON.stringify({ type: 'PV_DEBUG', msg: String(msg) })
      );
    } catch (e) {}
  }

  function fire(el) {
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (type) {
      try {
        if (el && el.isConnected) {
          el.dispatchEvent(new Event(type, { bubbles: true }));
        } else {
          document.dispatchEvent(new Event(type));
        }
      } catch (e) {}
    });
  }

  // PaiVate's own exit button, so contained fullscreen can always be left
  // even if the site offers no (reachable) exit control.
  var exitButton = null;
  function showExitButton(box) {
    if (!exitButton) {
      exitButton = document.createElement('button');
      exitButton.type = 'button';
      exitButton.setAttribute('aria-label', 'Exit fullscreen');
      exitButton.textContent = '✕';
      exitButton.style.cssText =
        'position:absolute!important;top:10px!important;right:10px!important;' +
        'z-index:2147483647!important;width:40px!important;height:40px!important;' +
        'border-radius:20px!important;border:1px solid rgba(255,255,255,.35)!important;' +
        'background:rgba(0,0,0,.55)!important;color:#fff!important;font:600 18px/38px system-ui,sans-serif!important;' +
        'text-align:center!important;padding:0!important;margin:0!important;cursor:pointer!important;' +
        'transition:opacity .25s ease!important;';
      var stop = function (e) { e.stopPropagation(); };
      exitButton.addEventListener('touchstart', stop, true);
      exitButton.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        dbg('PaiVate exit button tapped');
        exitFs();
      }, true);
    }
    box.appendChild(exitButton);
    if (!box.__pvRevealBound) {
      box.__pvRevealBound = true;
      // Any tap inside the contained player reveals the button again.
      box.addEventListener('touchstart', revealExitButton, { capture: true, passive: true });
      box.addEventListener('click', revealExitButton, true);
    }
    revealExitButton();
  }

  // Auto-hide: visible for 3 s after entering or after any tap in the pane.
  var exitHideTimer = null;
  function setExitButtonVisible(visible) {
    if (!exitButton) { return; }
    exitButton.style.setProperty('opacity', visible ? '1' : '0', 'important');
    exitButton.style.setProperty('pointer-events', visible ? 'auto' : 'none', 'important');
  }
  function revealExitButton() {
    if (!current || !exitButton) { return; }
    setExitButtonVisible(true);
    if (exitHideTimer) { clearTimeout(exitHideTimer); }
    exitHideTimer = setTimeout(function () { setExitButtonVisible(false); }, 3000);
  }
  function hideExitButton() {
    if (exitHideTimer) { clearTimeout(exitHideTimer); exitHideTimer = null; }
    if (exitButton && exitButton.parentNode) { exitButton.parentNode.removeChild(exitButton); }
  }

  // Contain the OUTERMOST player box so the site's own controls (e.g. the
  // YouTube mobile overlay with its exit-fullscreen button, which sits
  // outside #movie_player) stay inside and clickable.
  var PLAYER_BOXES = ['#player-container-id', '.player-container', '#movie_player', '.html5-video-player'];
  function targetOf(el) {
    if (!el || !el.closest) { return el; }
    for (var i = 0; i < PLAYER_BOXES.length; i++) {
      var box = el.closest(PLAYER_BOXES[i]);
      if (box) { return box; }
    }
    return el;
  }

  // position:fixed is trapped by an ancestor with transform/filter/contain
  // (and capped by its stacking context), so neutralise those while active.
  // The marked ancestors are remembered so they can be cleaned up even when
  // the contained box was already removed from the DOM (SPA navigation).
  var markedAncestors = [];
  function markAncestors(el) {
    unmarkAncestors();
    var a = el.parentElement;
    while (a && a !== document.documentElement) {
      a.classList.add('__pv-fs-anc');
      markedAncestors.push(a);
      a = a.parentElement;
    }
  }
  function unmarkAncestors() {
    for (var i = 0; i < markedAncestors.length; i++) {
      try { markedAncestors[i].classList.remove('__pv-fs-anc'); } catch (e) {}
    }
    markedAncestors = [];
  }

  var lastChangeAt = 0;

  // Diagnostics only. Do NOT toggle display:none on the video to force a
  // repaint: iOS can silence a playing video whose renderer was removed
  // (BUG-009). The old blank-video issue is solved by playsinline instead.
  function repaintVideo(box) {
    var v = box.tagName === 'VIDEO' ? box : box.querySelector('video');
    if (!v) { dbg('no <video> inside contained element'); return; }
    var r = v.getBoundingClientRect();
    var b = box.getBoundingClientRect();
    dbg('box ' + Math.round(b.width) + 'x' + Math.round(b.height) + ' @' + Math.round(b.left) + ',' + Math.round(b.top) +
      ' | video ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' @' + Math.round(r.left) + ',' + Math.round(r.top) +
      ' paused=' + v.paused + ' readyState=' + v.readyState + ' inlineStyle="' + (v.getAttribute('style') || '') + '"');
  }

  function exitFs() {
    if (!current) { return; }
    dbg('contained fullscreen OFF');
    lastChangeAt = Date.now();
    var box = current;
    hideExitButton();
    unmarkAncestors();
    box.classList.remove('__pv-fs');
    if (document.documentElement) { document.documentElement.classList.remove('__pv-fs-lock'); }
    current = null;
    post(false);
    fire(box);
  }

  function applyFs(el) {
    var t = targetOf(el);
    if (!t || current === t) { return; }
    if (current) { exitFs(); }
    ensureStyle();
    lastChangeAt = Date.now();
    current = t;
    t.classList.add('__pv-fs');
    markAncestors(t);
    dbg('contained fullscreen ON <' + t.tagName + (t.id ? '#' + t.id : '') +
      (t.className && t.className.split ? ' .' + t.className.split(' ')[0] : '') + '>');
    setTimeout(function () { repaintVideo(t); }, 60);
    document.documentElement.classList.add('__pv-fs-lock');
    showExitButton(t);
    post(true);
    fire(t);
  }

  // An exit request right after entering is a side effect (e.g. the site
  // reacting to iOS's native player closing in the safety net), not the user.
  function exitFromSite(source) {
    if (Date.now() - lastChangeAt < 800) {
      dbg('ignored early exit from ' + source);
      return;
    }
    exitFs();
  }

  // Sites often call several fullscreen APIs for ONE tap (container
  // requestFullscreen, then video webkitEnterFullscreen). Only treat a
  // repeat request as "exit" when it comes well after the last change.
  function enterFs(el) {
    var t = targetOf(el);
    if (t && current === t) {
      if (Date.now() - lastChangeAt > 800) { exitFs(); }
      return;
    }
    applyFs(el);
  }

  // Safety net: whatever API the site used, if iOS starts its native
  // full-device player while containment is on, pull the video back inline
  // and contain it in this pane instead.
  // iPhone plays a <video> WITHOUT the playsinline attribute in the native
  // full-device player as soon as it starts (desktop sites such as
  // youtube.com?app=desktop omit it). Mark every video inline-capable.
  function ensureInline(v) {
    if (!v || v.tagName !== 'VIDEO') { return; }
    if (!v.hasAttribute('playsinline')) { v.setAttribute('playsinline', ''); }
    if (!v.hasAttribute('webkit-playsinline')) { v.setAttribute('webkit-playsinline', ''); }
    try { v.playsInline = true; } catch (e) {}
  }

  function scanVideos(root) {
    if (!root || root.nodeType !== 1) { return; }
    if (root.tagName === 'VIDEO') { ensureInline(root); return; }
    var list = root.querySelectorAll ? root.querySelectorAll('video') : [];
    for (var i = 0; i < list.length; i++) { ensureInline(list[i]); }
  }

  var MP = HTMLMediaElement.prototype;
  var origPlay = MP.play;
  MP.play = function () {
    ensureInline(this);
    return origPlay.apply(this, arguments);
  };
  ['loadstart', 'loadedmetadata'].forEach(function (type) {
    document.addEventListener(type, function (e) { ensureInline(e.target); }, true);
  });
  // The contained player can be removed by SPA navigation without any exit
  // call: release the scroll lock / bars instead of leaving them stuck.
  function dropIfDetached() {
    if (current && !current.isConnected) {
      dbg('contained element detached -> exit');
      exitFs();
    }
  }

  // At document-start documentElement can still be null: retry briefly
  // instead of silently never observing new <video> elements.
  var observerTries = 0;
  function startObserver() {
    var root = document.documentElement;
    if (!root) {
      if (observerTries++ < 200) { setTimeout(startObserver, 25); }
      return;
    }
    try {
      new MutationObserver(function (mutations) {
        for (var m = 0; m < mutations.length; m++) {
          var added = mutations[m].addedNodes;
          for (var n = 0; n < added.length; n++) { scanVideos(added[n]); }
          if (current && mutations[m].removedNodes.length) { dropIfDetached(); }
        }
      }).observe(root, { childList: true, subtree: true });
    } catch (e) {}
    scanVideos(root);
  }
  startObserver();

  // Safety net: if iOS still opens its native full-device player while
  // containment is on, contain the player in this pane and keep retrying to
  // leave native mode (iOS ignores the request mid-transition), then resume
  // playback (iOS pauses the video when native fullscreen closes).
  var resumeAfterNative = null;

  function onNativeFullscreen(e) {
    var v = e.target;
    if (!window.__pvContainFs || !v || v.tagName !== 'VIDEO') { return; }
    if (v.__pvLeavingNative) { return; }
    v.__pvLeavingNative = true;
    dbg('native fullscreen detected (' + e.type + ') -> containing');
    ensureInline(v);
    applyFs(v);
    resumeAfterNative = v.paused ? null : v;
    [60, 400, 900, 1600].forEach(function (ms) {
      setTimeout(function () {
        if (v.webkitPresentationMode !== 'fullscreen') { return; }
        dbg('leaving native fullscreen (+' + ms + 'ms)');
        try { if (v.webkitSetPresentationMode) { v.webkitSetPresentationMode('inline'); } } catch (err) {}
        try { if (origExit) { origExit.call(v); } } catch (err) {}
      }, ms);
    });
    setTimeout(function () { v.__pvLeavingNative = false; }, 2000);
  }

  document.addEventListener('webkitendfullscreen', function (e) {
    var v = e.target;
    if (!v || v !== resumeAfterNative) { return; }
    resumeAfterNative = null;
    setTimeout(function () {
      if (v.paused) {
        dbg('resuming after native fullscreen');
        var p = v.play();
        if (p && p.catch) { p.catch(function (err) { dbg('resume failed: ' + err); }); }
      }
    }, 600);
  }, true);

  window.__pvSetContainFs = function (v) {
    window.__pvContainFs = !!v;
    if (!v) { exitFs(); }
  };

  window.__pvExitFs = function () {
    exitFs();
  };

  // Lets the app re-sync its bars with the page's real state (e.g. after
  // onLoadEnd) instead of resetting blindly.
  window.__pvReportFs = function () {
    dropIfDetached();
    post(!!current);
  };

  dbg('fullscreen helper installed, contain=' + window.__pvContainFs + ' url=' + location.href);

  var EP = Element.prototype;
  ['requestFullscreen', 'webkitRequestFullscreen', 'webkitRequestFullScreen'].forEach(function (name) {
    var orig = EP[name];
    EP[name] = function () {
      dbg(name + ' called on <' + (this.tagName || '?') + '> contain=' + window.__pvContainFs);
      if (window.__pvContainFs) { enterFs(this); return Promise.resolve(); }
      if (orig) { return orig.apply(this, arguments); }
      // No element fullscreen on iPhone: fall back to the native video player.
      var v = this.tagName === 'VIDEO' ? this : (this.querySelector ? this.querySelector('video') : null);
      if (v && origEnter) { origEnter.call(v); return Promise.resolve(); }
      return Promise.reject(new Error('Fullscreen not supported'));
    };
  });

  var VP = HTMLVideoElement.prototype;
  var origEnter = VP.webkitEnterFullscreen || VP.webkitEnterFullScreen;
  var origExit = VP.webkitExitFullscreen || VP.webkitExitFullScreen;
  VP.webkitEnterFullscreen = VP.webkitEnterFullScreen = function () {
    dbg('webkitEnterFullscreen called, contain=' + window.__pvContainFs);
    if (window.__pvContainFs) { enterFs(this); return; }
    if (origEnter) { return origEnter.apply(this, arguments); }
  };
  VP.webkitExitFullscreen = VP.webkitExitFullScreen = function () {
    if (current) { exitFromSite('video.webkitExitFullscreen'); return; }
    if (origExit) { return origExit.apply(this, arguments); }
  };
  try {
    var origDisplaying = Object.getOwnPropertyDescriptor(VP, 'webkitDisplayingFullscreen');
    Object.defineProperty(VP, 'webkitDisplayingFullscreen', {
      configurable: true,
      get: function () {
        if (current && (current === this || current.contains(this))) { return true; }
        return origDisplaying && origDisplaying.get ? origDisplaying.get.call(this) : false;
      }
    });
  } catch (e) {}

  // Media diagnostics (play / pause / mute / native fullscreen transitions).
  ['play', 'pause', 'volumechange', 'webkitbeginfullscreen', 'webkitendfullscreen', 'webkitpresentationmodechanged'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var v = e.target;
      if (!v || v.tagName !== 'VIDEO') { return; }
      dbg('video ' + type + ' paused=' + v.paused + ' muted=' + v.muted + ' volume=' + v.volume +
        ' mode=' + (v.webkitPresentationMode || '-') + ' contained=' + !!current);
    }, true);
  });

  document.addEventListener('webkitbeginfullscreen', onNativeFullscreen, true);
  document.addEventListener('webkitpresentationmodechanged', function (e) {
    var v = e.target;
    if (v && v.webkitPresentationMode === 'fullscreen') { onNativeFullscreen(e); }
  }, true);

  var DP = Document.prototype;
  ['fullscreenElement', 'webkitFullscreenElement', 'webkitCurrentFullScreenElement'].forEach(function (name) {
    try {
      var d = Object.getOwnPropertyDescriptor(DP, name);
      Object.defineProperty(DP, name, {
        configurable: true,
        get: function () {
          if (current) { return current; }
          return d && d.get ? d.get.call(this) : null;
        }
      });
    } catch (e) {}
  });
  ['fullscreenEnabled', 'webkitFullscreenEnabled'].forEach(function (name) {
    try {
      var d = Object.getOwnPropertyDescriptor(DP, name);
      Object.defineProperty(DP, name, {
        configurable: true,
        // Always report support: sites decide at page load whether to show
        // their fullscreen button (iPhone natively says "unsupported"), and
        // Split Screen may be turned on after the page has loaded.
        get: function () { return true; }
      });
    } catch (e) {}
  });
  ['exitFullscreen', 'webkitExitFullscreen', 'webkitCancelFullScreen'].forEach(function (name) {
    var orig = DP[name];
    DP[name] = function () {
      if (current) { exitFromSite('document.' + name); return Promise.resolve(); }
      return orig ? orig.apply(this, arguments) : Promise.resolve();
    };
  });
})();
true;`;
}
