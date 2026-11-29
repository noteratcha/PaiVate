import type { Tab } from '../types';

/** Maximum number of recently used tab WebViews kept alive in memory. */
export const MAX_MOUNTED_TABS = 4;

/**
 * Maintains an MRU (most-recently-used) pool of mounted WebView tab IDs so
 * switching between recent tabs preserves scroll position and avoids reloads.
 *
 * Security & lifecycle guarantees:
 * - Tabs removed from `tabs` (closed or wiped by Quick Burn) are dropped
 *   immediately so their WebViews unmount at once.
 * - Blank tabs (Speed Dial, empty `url`) are never kept in the WebView pool.
 */
export function updateMountedTabPool(
  prevIds: readonly string[],
  activeTabId: string,
  tabs: readonly Pick<Tab, 'id' | 'url'>[],
  maxMounted: number = MAX_MOUNTED_TABS
): string[] {
  const validWithUrl = new Set<string>();
  for (const tab of tabs) {
    if (tab.url) {
      validWithUrl.add(tab.id);
    }
  }

  const next: string[] = [];
  if (validWithUrl.has(activeTabId)) {
    next.push(activeTabId);
  }

  for (const id of prevIds) {
    if (id === activeTabId) continue;
    if (!validWithUrl.has(id)) continue;
    if (next.length >= maxMounted) break;
    next.push(id);
  }

  return next;
}
