/**
 * Cast to TV: finds the video on a page and decides whether a TV can play it.
 *
 * Pure TypeScript with no imports (see nowPlaying.ts), so the Node test runner
 * can load it. The page script runs only when the user presses "Cast to TV",
 * and never on YouTube (the caller checks the address first).
 *
 * The TV downloads the video itself, without the page's cookies. That is why
 * only a direct file or a stream playlist works, and DRM never does.
 */

export type CastFailure =
  | 'none' // no video on the page
  | 'iframe' // the player belongs to another site embedded in the page
  | 'drm'
  | 'unsupported'; // the page builds the video itself, no address to send

export interface CastVideo {
  url: string;
  contentType: string;
  title: string;
  artworkUrl: string;
  positionSec: number;
  isLive: boolean;
}

export type CastLookup =
  | { ok: true; video: CastVideo }
  | { ok: false; reason: CastFailure };

const FAILURES: readonly CastFailure[] = ['none', 'iframe', 'drm', 'unsupported'];
const MAX_URL_LENGTH = 4096;
const MAX_TITLE_LENGTH = 200;

const TYPE_BY_EXTENSION: Record<string, string> = {
  m3u8: 'application/x-mpegURL',
  mpd: 'application/dash+xml',
  webm: 'video/webm',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
};

/** Address extension first; the page's own type only when it is a media type. */
export function castContentType(url: string, pageType: string): string {
  const path = url.split(/[?#]/)[0];
  const extension = /\.([a-z0-9]{2,5})$/i.exec(path)?.[1].toLowerCase() ?? '';
  const known = TYPE_BY_EXTENSION[extension];
  if (known) return known;
  const type = pageType.split(';')[0].trim();
  return /^(video|audio)\/[\w.+-]+$|^application\/(x-mpegurl|vnd\.apple\.mpegurl|dash\+xml)$/i.test(
    type
  )
    ? type
    : 'video/mp4';
}

/**
 * `token` ties the answer to this request, so a page cannot send a video by
 * itself. It must contain only letters, digits and "_".
 */
export function buildFindCastVideoJS(token: string): string {
  if (!/^\w+$/.test(token)) throw new Error('Invalid cast token');
  return `(function () {
  function reply(data) {
    data.type = 'PV_CAST_VIDEO';
    data.token = '${token}';
    window.ReactNativeWebView.postMessage(JSON.stringify(data));
  }
  try {
    var best = null, bestScore = -1;
    var videos = document.querySelectorAll('video');
    for (var i = 0; i < videos.length; i++) {
      var v = videos[i];
      if (!v.currentSrc && !v.src && !v.srcObject) continue;
      var box = v.getBoundingClientRect();
      var score = box.width * box.height + (v.paused ? 0 : 1e9);
      if (score > bestScore) { best = v; bestScore = score; }
    }
    if (!best) {
      var frames = document.querySelectorAll('iframe'), big = false;
      for (var f = 0; f < frames.length; f++) {
        var r = frames[f].getBoundingClientRect();
        if (r.width >= 200 && r.height >= 110) big = true;
      }
      reply({ reason: big ? 'iframe' : 'none' });
      return true;
    }
    if (best.mediaKeys) { reply({ reason: 'drm' }); return true; }
    var src = best.currentSrc || best.src || '', mime = '';
    if (/^https?:/i.test(src)) {
      var sources = best.querySelectorAll('source');
      for (var s = 0; s < sources.length; s++) {
        if (sources[s].src === src) mime = sources[s].type || '';
      }
    } else {
      // Streaming player: the video is a blob, the playlist it reads is not.
      var entries = performance.getEntriesByType('resource'), lists = [];
      for (var e = 0; e < entries.length; e++) {
        if (/^https?:[^?#]*\\.(m3u8|mpd)([?#]|$)/i.test(entries[e].name)) lists.push(entries[e].name);
      }
      src = lists[0] || '';
      for (var m = 0; m < lists.length; m++) {
        if (/master/i.test(lists[m])) src = lists[m];
      }
      if (!src) { reply({ reason: 'unsupported' }); return true; }
    }
    var poster = best.poster || '';
    reply({
      url: src,
      mime: mime,
      title: document.title || '',
      artwork: poster,
      position: best.currentTime || 0,
      live: best.duration === Infinity
    });
  } catch (err) {
    reply({ reason: 'none' });
  }
  return true;
})(); true;`;
}

/** Null when the message is not the answer to the request `token`. */
export function parseCastVideoMessage(
  data: unknown,
  token: string | null
): CastLookup | null {
  if (typeof data !== 'object' || data === null) return null;
  const c = data as Record<string, unknown>;
  if (c.type !== 'PV_CAST_VIDEO' || !token || c.token !== token) return null;

  const reason = FAILURES.find((failure) => failure === c.reason);
  if (reason) return { ok: false, reason };

  const url = typeof c.url === 'string' ? c.url.trim() : '';
  if (!/^https?:\/\//i.test(url) || url.length > MAX_URL_LENGTH) {
    return { ok: false, reason: 'unsupported' };
  }
  const artwork = typeof c.artwork === 'string' ? c.artwork : '';
  const position = typeof c.position === 'number' ? c.position : 0;
  return {
    ok: true,
    video: {
      url,
      contentType: castContentType(url, typeof c.mime === 'string' ? c.mime : ''),
      title:
        typeof c.title === 'string'
          ? c.title.replace(/\s+/g, ' ').trim().slice(0, MAX_TITLE_LENGTH)
          : '',
      artworkUrl:
        /^https?:\/\//i.test(artwork) && artwork.length <= MAX_URL_LENGTH ? artwork : '',
      positionSec: Number.isFinite(position) && position > 0 ? position : 0,
      isLive: c.live === true,
    },
  };
}

/** A Private tab must not leave its page title or picture on the TV. */
export function forPrivateTab(video: CastVideo): CastVideo {
  return { ...video, title: '', artworkUrl: '' };
}
