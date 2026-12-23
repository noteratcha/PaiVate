import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Turn-by-turn navigation is only part of builds made with a Google Maps key
 * (see app.config.js). Other builds leave out the native code and the location
 * permission, so nothing may import the Navigation SDK before checking this.
 */
const flags: unknown = Constants.expoConfig?.extra?.navigation;

export const isNavigationSupported =
  typeof flags === 'object' &&
  flags !== null &&
  (flags as Record<string, unknown>)[Platform.OS] === true;
