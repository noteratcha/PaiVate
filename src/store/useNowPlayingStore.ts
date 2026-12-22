import { create } from 'zustand';
import {
  clearPrivateNowPlaying,
  EMPTY_NOW_PLAYING,
  MediaSource,
  MediaStatePayload,
  NowPlayingInfo,
  pruneNowPlayingTabs,
  RecentMediaItem,
  reduceMediaState,
} from '../core/media/nowPlaying';

/**
 * "Now playing" state shared by the phone UI and (later) the car screens.
 * Memory only — never persisted, so nothing about what was played survives
 * an app restart and no Privacy Policy change is needed.
 */
interface NowPlayingStore {
  current: NowPlayingInfo | null;
  recent: RecentMediaItem[];
  applyMediaState: (
    source: MediaSource,
    payload: MediaStatePayload | null,
    pageUrl: string
  ) => void;
  pruneTabs: (aliveTabIds: readonly string[]) => void;
  clearPrivate: () => void;
}

export const useNowPlayingStore = create<NowPlayingStore>((set) => ({
  ...EMPTY_NOW_PLAYING,
  applyMediaState: (source, payload, pageUrl) =>
    set((state) => {
      const next = reduceMediaState(state, source, payload, pageUrl, Date.now());
      return next.current === state.current && next.recent === state.recent
        ? state
        : next;
    }),
  pruneTabs: (aliveTabIds) =>
    set((state) => {
      const next = pruneNowPlayingTabs(state, aliveTabIds);
      return next === state ? state : next;
    }),
  clearPrivate: () =>
    set((state) => {
      const next = clearPrivateNowPlaying(state);
      return next === state ? state : next;
    }),
}));
