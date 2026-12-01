import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Bookmark, BookmarkFolder, SpeedDialItem } from '../types';
import { generateId, getDisplayHost } from '../utils/urlHelper';

function speedDialItem(id: string, title: string, url: string): SpeedDialItem {
  return { id, title, url };
}

const DEFAULT_SPEED_DIAL: SpeedDialItem[] = [
  speedDialItem('sd_google', 'Google', 'https://www.google.com'),
  speedDialItem('sd_youtube', 'YouTube', 'https://m.youtube.com'),
  speedDialItem('sd_iqiyi', 'iQIYI', 'https://www.iq.com'),
  speedDialItem('sd_viu', 'Viu', 'https://www.viu.com'),
  speedDialItem('sd_hbomax', 'HBO Max', 'https://www.hbomax.com'),
  speedDialItem('sd_wetv', 'WeTV', 'https://wetv.vip'),
  speedDialItem('sd_netflix', 'Netflix', 'https://www.netflix.com'),
  speedDialItem('sd_googlemaps', 'Google Maps', 'https://www.google.com/maps'),
];

/** Speed Dial URLs shipped before persist version 1 (used by `migrate`). */
const LEGACY_DEFAULT_SPEED_DIAL_URLS = [
  'https://www.google.com',
  'https://duckduckgo.com',
  'https://th.wikipedia.org',
  'https://m.youtube.com',
  'https://github.com',
  'https://pantip.com',
];

function isLegacyDefaultSpeedDial(value: unknown): boolean {
  if (!Array.isArray(value)) return false;
  const urls = value.map((item: unknown) =>
    typeof item === 'object' && item !== null && 'url' in item
      ? (item as { url: unknown }).url
      : null
  );
  return (
    urls.length === LEGACY_DEFAULT_SPEED_DIAL_URLS.length &&
    urls.every((url, i) => url === LEGACY_DEFAULT_SPEED_DIAL_URLS[i])
  );
}

interface BookmarksState {
  bookmarks: Bookmark[];
  folders: BookmarkFolder[];
  speedDial: SpeedDialItem[];
  addBookmark: (title: string, url: string, folderId?: string | null) => void;
  updateBookmark: (
    id: string,
    updates: Partial<Pick<Bookmark, 'title' | 'url' | 'folderId'>>
  ) => void;
  removeBookmark: (id: string) => void;
  removeBookmarkByUrl: (url: string) => void;
  addFolder: (name: string) => string;
  renameFolder: (id: string, name: string) => void;
  removeFolder: (id: string) => void;
  addSpeedDial: (title: string, url: string) => void;
  updateSpeedDial: (id: string, title: string, url: string) => void;
  removeSpeedDial: (id: string) => void;
}

export const useBookmarksStore = create<BookmarksState>()(
  persist(
    (set) => ({
      bookmarks: [],
      folders: [],
      speedDial: DEFAULT_SPEED_DIAL,

      addBookmark: (title, url, folderId = null) => {
        const trimmedUrl = url.trim();
        if (!trimmedUrl) return;
        const normalizedUrl = /^https?:\/\//i.test(trimmedUrl)
          ? trimmedUrl
          : `https://${trimmedUrl}`;

        set((state) => {
          const exists = state.bookmarks.some((b) => b.url === normalizedUrl);
          if (exists) {
            return state;
          }
          const bookmark: Bookmark = {
            id: generateId('bm'),
            title: title.trim() || getDisplayHost(normalizedUrl),
            url: normalizedUrl,
            folderId,
            createdAt: Date.now(),
          };
          return { bookmarks: [bookmark, ...state.bookmarks] };
        });
      },

      updateBookmark: (id, updates) =>
        set((state) => ({
          bookmarks: state.bookmarks.map((bm) => {
            if (bm.id !== id) return bm;
            const nextUrl = updates.url
              ? /^https?:\/\//i.test(updates.url.trim())
                ? updates.url.trim()
                : `https://${updates.url.trim()}`
              : bm.url;
            return {
              ...bm,
              ...updates,
              url: nextUrl,
              faviconUrl: undefined,
            };
          }),
        })),

      removeBookmark: (id) =>
        set((state) => ({
          bookmarks: state.bookmarks.filter((bm) => bm.id !== id),
        })),

      removeBookmarkByUrl: (url) =>
        set((state) => ({
          bookmarks: state.bookmarks.filter((bm) => bm.url !== url),
        })),

      addFolder: (name) => {
        const id = generateId('fld');
        const trimmed = name.trim();
        if (!trimmed) return id;
        const folder: BookmarkFolder = {
          id,
          name: trimmed,
          createdAt: Date.now(),
        };
        set((state) => ({ folders: [...state.folders, folder] }));
        return id;
      },

      renameFolder: (id, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => ({
          folders: state.folders.map((f) =>
            f.id === id ? { ...f, name: trimmed } : f
          ),
        }));
      },

      removeFolder: (id) =>
        set((state) => ({
          folders: state.folders.filter((f) => f.id !== id),
          bookmarks: state.bookmarks.map((bm) =>
            bm.folderId === id ? { ...bm, folderId: null } : bm
          ),
        })),

      addSpeedDial: (title, url) => {
        const trimmedUrl = url.trim();
        if (!trimmedUrl) return;
        const normalizedUrl = /^https?:\/\//i.test(trimmedUrl)
          ? trimmedUrl
          : `https://${trimmedUrl}`;
        const item: SpeedDialItem = {
          id: generateId('sd'),
          title: title.trim() || getDisplayHost(normalizedUrl),
          url: normalizedUrl,
        };
        set((state) => ({ speedDial: [...state.speedDial, item] }));
      },

      updateSpeedDial: (id, title, url) => {
        const trimmedUrl = url.trim();
        if (!trimmedUrl) return;
        const normalizedUrl = /^https?:\/\//i.test(trimmedUrl)
          ? trimmedUrl
          : `https://${trimmedUrl}`;
        set((state) => ({
          speedDial: state.speedDial.map((item) =>
            item.id === id
              ? {
                  ...item,
                  title: title.trim() || getDisplayHost(normalizedUrl),
                  url: normalizedUrl,
                  faviconUrl: undefined,
                }
              : item
          ),
        }));
      },

      removeSpeedDial: (id) =>
        set((state) => ({
          speedDial: state.speedDial.filter((item) => item.id !== id),
        })),
    }),
    {
      name: 'paivate-bookmarks-v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      // v0 -> v1: swap the old default Speed Dial for the streaming/maps set,
      // but only if the user never customised it.
      migrate: (persistedState, version) => {
        const state = persistedState as Partial<BookmarksState>;
        if (version < 1 && isLegacyDefaultSpeedDial(state.speedDial)) {
          return { ...state, speedDial: DEFAULT_SPEED_DIAL } as BookmarksState;
        }
        return state as BookmarksState;
      },
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        if (Array.isArray(state.bookmarks)) {
          state.bookmarks = state.bookmarks.map((bm) => ({
            ...bm,
            faviconUrl: undefined,
          }));
        }
        if (Array.isArray(state.speedDial)) {
          state.speedDial = state.speedDial.map((item) => ({
            ...item,
            faviconUrl: undefined,
          }));
        }
      },
    }
  )
);
