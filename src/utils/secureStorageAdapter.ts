import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import type { StateStorage } from 'zustand/middleware';

/**
 * Encrypted storage adapter for Zustand persist (used for VIP entitlement cache
 * and the 1-hour/day free quota):
 * - iOS: Keychain (persists even across app uninstall!)
 * - Android: Keystore-backed EncryptedSharedPreferences (resists plain JSON edits)
 * - Graceful fallback to AsyncStorage if SecureStore is unavailable or throws.
 */
function sanitizeSecureKey(name: string): string {
  // SecureStore keys allow only alphanumeric, '.', '-', and '_'
  return name.replace(/[^a-zA-Z0-9._-]/g, '_');
}

export const secureStorageAdapter: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    const key = sanitizeSecureKey(name);
    try {
      const value = await SecureStore.getItemAsync(key);
      if (value !== null) return value;
    } catch {
      // Fall through to AsyncStorage fallback
    }
    try {
      return await AsyncStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    const key = sanitizeSecureKey(name);
    try {
      await SecureStore.setItemAsync(key, value);
      return;
    } catch {
      // Fall through to AsyncStorage fallback (e.g. >2KB value or unsupported platform)
    }
    try {
      await AsyncStorage.setItem(name, value);
    } catch {
      // Non-fatal storage error
    }
  },
  removeItem: async (name: string): Promise<void> => {
    const key = sanitizeSecureKey(name);
    try {
      await SecureStore.deleteItemAsync(key);
    } catch {
      // Ignore
    }
    try {
      await AsyncStorage.removeItem(name);
    } catch {
      // Ignore
    }
  },
};

/**
 * Lightweight zero-cost server clock lookup using the HTTP `Date` header from
 * PaiVate's Vercel edge endpoint. Used to detect device clock rollback tampering.
 * Returns `null` when offline or on timeout (never throws).
 */
export async function fetchServerClockMs(
  timeoutMs = 4000
): Promise<number | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch('https://paivate.vercel.app/favicon.svg', {
      method: 'HEAD',
      cache: 'no-store',
      signal: controller.signal,
    });
    const dateHeader = response.headers.get('date');
    if (!dateHeader) return null;
    const parsed = Date.parse(dateHeader);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
