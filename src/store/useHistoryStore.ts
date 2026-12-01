import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { HistoryItem } from '../types';
import { generateId, getDisplayHost } from '../utils/urlHelper';

const MAX_HISTORY_ITEMS = 500;

/**
 * Comparison key for "same page": ignores the #fragment (in-page anchors,
 * hash-based SPA routing) and a trailing slash on the path, so
 * `https://a.com/x`, `https://a.com/x/` and `https://a.com/x#top` are one visit.
 */
function toHistoryKey(url: string): string {
  const withoutHash = url.split('#')[0];
  const queryIndex = withoutHash.indexOf('?');
  const path = queryIndex === -1 ? withoutHash : withoutHash.slice(0, queryIndex);
  const query = queryIndex === -1 ? '' : withoutHash.slice(queryIndex);
  return `${path.replace(/\/+$/, '')}${query}`;
}

interface HistoryState {
  items: HistoryItem[];
  addHistoryItem: (title: string, url: string) => void;
  removeHistoryItem: (id: string) => void;
  clearHistory: () => void;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      items: [],

      addHistoryItem: (title, url) => {
        const trimmedUrl = url.trim();
        if (
          !trimmedUrl ||
          trimmedUrl === 'about:blank' ||
          (!trimmedUrl.startsWith('http://') &&
            !trimmedUrl.startsWith('https://'))
        ) {
          return;
        }

        set((state) => {
          const latest = state.items[0];
          const cleanTitle = title.trim() || getDisplayHost(trimmedUrl);

          // Avoid duplicate consecutive entries for the same page
          if (latest && toHistoryKey(latest.url) === toHistoryKey(trimmedUrl)) {
            const updated: HistoryItem = {
              ...latest,
              url: trimmedUrl,
              title: cleanTitle,
              visitedAt: Date.now(),
            };
            return { items: [updated, ...state.items.slice(1)] };
          }

          const newItem: HistoryItem = {
            id: generateId('hist'),
            title: cleanTitle,
            url: trimmedUrl,
            visitedAt: Date.now(),
          };

          return {
            items: [newItem, ...state.items].slice(0, MAX_HISTORY_ITEMS),
          };
        });
      },

      removeHistoryItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      clearHistory: () => set({ items: [] }),
    }),
    {
      name: 'paivate-history-v1',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (!state?.items) return;
        state.items = state.items.map((item) => ({
          ...item,
          faviconUrl: undefined,
        }));
      },
    }
  )
);
