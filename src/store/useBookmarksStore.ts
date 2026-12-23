import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { AppCategory, Bookmark, BookmarkFolder, SpeedDialItem } from '../types';
import {
  DEFAULT_CATEGORIZED_SPEED_DIAL,
  inferAppCategory,
  resolveItemCategory,
  simplifySpeedDial,
  upgradeSpeedDialToCategorized,
} from '../utils/appCategories';
import { generateId, getDisplayHost } from '../utils/urlHelper';

const DEFAULT_SPEED_DIAL: SpeedDialItem[] = DEFAULT_CATEGORIZED_SPEED_DIAL;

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
  addSpeedDial: (title: string, url: string, category?: AppCategory) => void;
  updateSpeedDial: (
    id: string,
    title: string,
    url: string,
    category?: AppCategory
  ) => void;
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

      addSpeedDial: (title, url, category) => {
        const trimmedUrl = url.trim();
        if (!trimmedUrl) return;
        const normalizedUrl = /^https?:\/\/|^paivate:\/\//i.test(trimmedUrl)
          ? trimmedUrl
          : `https://${trimmedUrl}`;
        const item: SpeedDialItem = {
          id: generateId('sd'),
          title: title.trim() || getDisplayHost(normalizedUrl),
          url: normalizedUrl,
          category: category ?? inferAppCategory(normalizedUrl),
        };
        set((state) => ({ speedDial: [...state.speedDial, item] }));
      },

      updateSpeedDial: (id, title, url, category) => {
        const trimmedUrl = url.trim();
        if (!trimmedUrl) return;
        const normalizedUrl = /^https?:\/\/|^paivate:\/\//i.test(trimmedUrl)
          ? trimmedUrl
          : `https://${trimmedUrl}`;
        set((state) => ({
          speedDial: state.speedDial.map((item) =>
            item.id === id
              ? {
                  ...item,
                  title: title.trim() || getDisplayHost(normalizedUrl),
                  url: normalizedUrl,
                  category:
                    category ??
                    (normalizedUrl !== item.url
                      ? inferAppCategory(normalizedUrl)
                      : resolveItemCategory(item)),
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
      version: 8,
      migrate: (persistedState, version) => {
        const state = (persistedState ?? {}) as Partial<BookmarksState>;
        let nextSpeedDial = state.speedDial;
        if (version < 1 && isLegacyDefaultSpeedDial(nextSpeedDial)) {
          nextSpeedDial = DEFAULT_SPEED_DIAL;
        }
        if (version < 3) {
          nextSpeedDial = upgradeSpeedDialToCategorized(nextSpeedDial);
        }
        // v4 (owner decision 2026-12-02): the home page shows only the video
        // apps — replace any stored list (drops Maps, GAC and the rest).
        if (version < 4) {
          nextSpeedDial = DEFAULT_SPEED_DIAL.map((item) => ({ ...item }));
        }
        // v5: add the Chrome shortcut once, keeping the user's own list.
        if (
          version < 5 &&
          Array.isArray(nextSpeedDial) &&
          !nextSpeedDial.some((item) => item.url === 'paivate://open-chrome')
        ) {
          const chrome = DEFAULT_SPEED_DIAL.find((item) => item.id === 'sd_chrome');
          if (chrome) nextSpeedDial = [...nextSpeedDial, { ...chrome }];
        }
        // v6 (store review 2026-12-03): Netflix does not play inside a
        // WebView, so drop the untouched default Netflix shortcut.
        if (version < 6 && Array.isArray(nextSpeedDial)) {
          nextSpeedDial = nextSpeedDial.filter(
            (item) =>
              !(item.id === 'sd_netflix' && item.url === 'https://www.netflix.com')
          );
        }
        // v7 (2026-12-09): 2-zone Car Dashboard shortcuts (General + Video & Music),
        // non-destructively appending new defaults while keeping user edits intact.
        if (version < 7) {
          nextSpeedDial = upgradeSpeedDialToCategorized(nextSpeedDial);
        }
        // v8 (owner decision 2026-12-24): only Chrome and Google Maps by default.
        if (version < 8 && Array.isArray(nextSpeedDial)) {
          nextSpeedDial = simplifySpeedDial(nextSpeedDial);
        }
        return {
          ...state,
          speedDial: nextSpeedDial ?? DEFAULT_SPEED_DIAL,
        } as BookmarksState;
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
            category: resolveItemCategory(item),
            faviconUrl: undefined,
          }));
        }
      },
    }
  )
);
