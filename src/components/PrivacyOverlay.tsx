import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BlurView } from 'expo-blur';
import * as LocalAuthentication from 'expo-local-authentication';
import { Lock, Shield } from 'lucide-react-native';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';

interface PrivacyOverlayProps {
  appLockEnabled: boolean;
  privacyBlurEnabled: boolean;
  /** True once persisted settings have been loaded from AsyncStorage. */
  settingsHydrated: boolean;
  theme: ThemePalette;
  t: TranslationStrings;
}

export const PrivacyOverlay: React.FC<PrivacyOverlayProps> = ({
  appLockEnabled,
  privacyBlurEnabled,
  settingsHydrated,
  theme,
  t,
}) => {
  const [isBlurred, setIsBlurred] = useState(false);
  const [isLocked, setIsLocked] = useState(settingsHydrated && appLockEnabled);
  // Cold-launch lock is decided exactly ONCE, when the persisted settings
  // arrive (BUG-013). Later changes of `appLockEnabled` (the user turning
  // App Lock on in Settings, right after passing Face ID there) never
  // trigger an immediate re-lock; locking then only happens on background.
  const coldLaunchHandledRef = useRef(settingsHydrated);
  useEffect(() => {
    if (!settingsHydrated || coldLaunchHandledRef.current) return;
    coldLaunchHandledRef.current = true;
    if (appLockEnabled) setIsLocked(true);
  }, [settingsHydrated, appLockEnabled]);
  const appStateRef = useRef<string>(AppState.currentState ?? 'active');
  const isAuthenticatingRef = useRef(false);

  const authenticate = useCallback(async () => {
    if (isAuthenticatingRef.current) return;
    isAuthenticatingRef.current = true;
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !isEnrolled) {
        setIsLocked(false);
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: t.authPrompt,
        fallbackLabel: t.unlockWithBiometrics,
        cancelLabel: t.cancel,
        disableDeviceFallback: false,
      });

      if (result.success) {
        setIsLocked(false);
      }
    } finally {
      isAuthenticatingRef.current = false;
    }
  }, [t.authPrompt, t.cancel, t.unlockWithBiometrics]);

  useEffect(() => {
    if (appLockEnabled && isLocked) {
      void authenticate();
    } else if (!appLockEnabled) {
      setIsLocked(false);
    }
  }, [appLockEnabled, isLocked, authenticate]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextState;

      if (nextState === 'inactive' || nextState === 'background') {
        if (privacyBlurEnabled) {
          setIsBlurred(true);
        }
        if (appLockEnabled && nextState === 'background') {
          setIsLocked(true);
        }
      } else if (nextState === 'active') {
        setIsBlurred(false);
        if (
          appLockEnabled &&
          (prevState === 'background' || prevState === 'inactive')
        ) {
          if (isLocked) {
            void authenticate();
          }
        }
      }
    });

    return () => subscription.remove();
  }, [appLockEnabled, privacyBlurEnabled, isLocked, authenticate]);

  // Until settings are loaded we cannot know whether App Lock is on: cover
  // the browser (a few ms on launch) so no page content flashes unlocked.
  if (!settingsHydrated) {
    return (
      <View
        style={[StyleSheet.absoluteFill, styles.overlay, { backgroundColor: theme.background }]}
        pointerEvents="auto"
      />
    );
  }

  if (!isBlurred && !isLocked) {
    return null;
  }

  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        styles.overlay,
        Platform.OS === 'android' && styles.androidBackdrop,
      ]}
      pointerEvents="auto"
    >
      <BlurView intensity={95} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={styles.centerContent}>
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: theme.accentSoft },
          ]}
        >
          {isLocked ? (
            <Lock size={34} color={theme.accent} />
          ) : (
            <Shield size={34} color={theme.accent} />
          )}
        </View>

        <Text style={styles.title}>
          {isLocked ? t.appLockedTitle : t.appName}
        </Text>

        {isLocked ? (
          <>
            <Text style={styles.subtitle}>{t.appLockedSubtitle}</Text>
            <Pressable
              onPress={() => void authenticate()}
              style={[styles.unlockButton, { backgroundColor: theme.accent }]}
            >
              <Text style={[styles.unlockText, { color: theme.onAccent }]}>{t.unlockWithBiometrics}</Text>
            </Pressable>
          </>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  androidBackdrop: {
    backgroundColor: 'rgba(15, 23, 42, 0.96)',
  },
  centerContent: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: '#CBD5E1',
    fontSize: 16,
    lineHeight: 25,
    textAlign: 'center',
    marginBottom: 28,
  },
  unlockButton: {
    paddingHorizontal: 24,
    minHeight: 50,
    justifyContent: 'center',
    borderRadius: 25,
  },
  unlockText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
  },
});
