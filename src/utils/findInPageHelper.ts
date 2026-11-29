/**
 * Self-contained Find-in-Page injected JavaScript helper for WebView.
 *
 * Safely highlights case-insensitive text matches inside text nodes (skipping
 * scripts, styles, and form inputs), navigates next/previous matches, and
 * restores the DOM cleanly on close.
 */

const FIND_RUNTIME_INIT_JS = `
(function() {
  if (window.__pvFind) return;

  var STYLE_ID = '__pv_find_style';
  var MAX_MARKS = 500;
  var SKIP_TAGS = {
    SCRIPT: 1,
    STYLE: 1,
    NOSCRIPT: 1,
    TEXTAREA: 1,
    INPUT: 1,
    SELECT: 1,
    IFRAME: 1,
    SVG: 1
  };

  function postResult(current, total) {
    try {
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'FIND_IN_PAGE_RESULT',
          current: current,
          total: total
        }));
      }
    } catch (e) {}
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent =
      'mark[data-pv-find="1"] { background: #FDE047 !important; color: #0F172A !important; border-radius: 3px !important; padding: 0 1px !important; }' +
      'mark[data-pv-find="1"][data-pv-find-active="1"] { background: #22C55E !important; color: #FFFFFF !important; outline: 2px solid #16A34A !important; }';
    (document.head || document.documentElement).appendChild(style);
  }

  var state = { marks: [], index: -1 };

  function clearInternal(notify) {
    var existing = document.querySelectorAll('mark[data-pv-find="1"]');
    for (var i = 0; i < existing.length; i += 1) {
      var mark = existing[i];
      var parent = mark.parentNode;
      if (parent) {
        parent.replaceChild(document.createTextNode(mark.textContent || ''), mark);
        parent.normalize();
      }
    }
    state.marks = [];
    state.index = -1;
    if (notify) {
      postResult(0, 0);
    }
  }

  function focusIndex(nextIndex) {
    if (state.marks.length === 0) {
      state.index = -1;
      postResult(0, 0);
      return;
    }
    if (state.index >= 0 && state.marks[state.index]) {
      state.marks[state.index].removeAttribute('data-pv-find-active');
    }
    var count = state.marks.length;
    var wrapped = ((nextIndex % count) + count) % count;
    state.index = wrapped;
    var active = state.marks[wrapped];
    active.setAttribute('data-pv-find-active', '1');
    try {
      active.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    } catch (e) {
      try { active.scrollIntoView(); } catch (e2) {}
    }
    postResult(wrapped + 1, count);
  }

  function search(rawQuery) {
    clearInternal(false);
    var query = (typeof rawQuery === 'string' ? rawQuery : '').trim();
    if (!query || !document.body) {
      postResult(0, 0);
      return;
    }
    ensureStyle();
    var lowerQuery = query.toLowerCase();
    var queryLen = lowerQuery.length;

    var walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function(node) {
          var parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (SKIP_TAGS[parent.tagName]) return NodeFilter.FILTER_REJECT;
          if (parent.getAttribute('data-pv-find') === '1') return NodeFilter.FILTER_REJECT;
          var text = node.nodeValue;
          if (!text || text.toLowerCase().indexOf(lowerQuery) === -1) {
            return NodeFilter.FILTER_SKIP;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    var nodes = [];
    var currentNode = walker.nextNode();
    while (currentNode) {
      nodes.push(currentNode);
      currentNode = walker.nextNode();
    }

    for (var n = 0; n < nodes.length && state.marks.length < MAX_MARKS; n += 1) {
      var textNode = nodes[n];
      var text = textNode.nodeValue || '';
      var lower = text.toLowerCase();
      var frag = document.createDocumentFragment();
      var cursor = 0;
      var matchAt = lower.indexOf(lowerQuery, cursor);

      while (matchAt !== -1 && state.marks.length < MAX_MARKS) {
        if (matchAt > cursor) {
          frag.appendChild(document.createTextNode(text.slice(cursor, matchAt)));
        }
        var mark = document.createElement('mark');
        mark.setAttribute('data-pv-find', '1');
        mark.textContent = text.slice(matchAt, matchAt + queryLen);
        frag.appendChild(mark);
        state.marks.push(mark);

        cursor = matchAt + queryLen;
        matchAt = lower.indexOf(lowerQuery, cursor);
      }

      if (cursor < text.length) {
        frag.appendChild(document.createTextNode(text.slice(cursor)));
      }
      if (textNode.parentNode) {
        textNode.parentNode.replaceChild(frag, textNode);
      }
    }

    if (state.marks.length > 0) {
      focusIndex(0);
    } else {
      postResult(0, 0);
    }
  }

  window.__pvFind = {
    search: search,
    next: function() { focusIndex(state.index + 1); },
    prev: function() { focusIndex(state.index - 1); },
    clear: function() { clearInternal(true); }
  };
})();
`;

export function buildFindInPageJS(query: string): string {
  const serialized = JSON.stringify(query);
  return `${FIND_RUNTIME_INIT_JS}\nwindow.__pvFind && window.__pvFind.search(${serialized});\ntrue;`;
}

export const FIND_NEXT_JS = `${FIND_RUNTIME_INIT_JS}\nwindow.__pvFind && window.__pvFind.next();\ntrue;`;

export const FIND_PREV_JS = `${FIND_RUNTIME_INIT_JS}\nwindow.__pvFind && window.__pvFind.prev();\ntrue;`;

export const CLEAR_FIND_JS = `if (window.__pvFind) { window.__pvFind.clear(); }\ntrue;`;
