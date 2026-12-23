import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Keyboard,
  Linking,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  AudioGuidance,
  MapColorScheme,
  NavigationNightMode,
  NavigationProvider,
  NavigationSessionStatus,
  NavigationView,
  RouteStatus,
  TaskRemovedBehavior,
  TravelMode,
  useNavigation,
  type LatLng,
  type MapViewController,
} from '@googlemaps/react-native-navigation-sdk';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Navigation, Search, Volume2, VolumeX } from 'lucide-react-native';
import { Button, Field, IconButton, ScreenHeader } from '../components/ui';
import {
  parseCoordinates,
  toDestination,
  type NavigationDestination,
} from '../core/navigation/destination';
import { TranslationStrings } from '../i18n/translations';
import { ThemePalette } from '../types';

interface NavigationScreenProps {
  /** Place of the Google Maps page the user came from, if it has one. */
  initialDestination: NavigationDestination | null;
  theme: ThemePalette;
  t: TranslationStrings;
  onClose: () => void;
}

type Stage = 'intro' | 'preparing' | 'pick' | 'starting' | 'guiding' | 'failed';

const DESTINATION_MARKER = 'destination';
const FIRST_FIX_TIMEOUT_MS = 20000;
/** The SDK's first start can be slow, so say what to check instead of only spinning. */
const SLOW_START_MS = 15000;

const NavigationContent: React.FC<NavigationScreenProps> = ({
  initialDestination,
  theme,
  t,
  onClose,
}) => {
  const {
    navigationController,
    removeAllListeners,
    setOnArrival,
    setOnLocationChanged,
  } = useNavigation();
  const [stage, setStage] = useState<Stage>('intro');
  const [message, setMessage] = useState('');
  const [needsSettings, setNeedsSettings] = useState(false);
  const [query, setQuery] = useState('');
  const [destination, setDestination] =
    useState<NavigationDestination | null>(initialDestination);
  const [slow, setSlow] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [map, setMap] = useState<MapViewController | null>(null);
  const sessionRef = useRef(false);
  const mountedRef = useRef(true);
  const fixRef = useRef(false);
  const fixWaitersRef = useRef<Array<() => void>>([]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      removeAllListeners();
      // Location stops being read as soon as the screen is closed.
      if (sessionRef.current) {
        sessionRef.current = false;
        void navigationController.cleanup().catch(() => undefined);
      }
    };
    // Only on unmount: the controller and setters may change identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  useEffect(() => {
    if (stage !== 'preparing') return;
    const timer = setTimeout(() => setSlow(true), SLOW_START_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [stage]);

  const fail = useCallback((text: string, openSettings = false) => {
    if (!mountedRef.current) return;
    setMessage(text);
    setNeedsSettings(openSettings);
    setStage('failed');
  }, []);

  const prepare = useCallback(async () => {
    setMessage('');
    setNeedsSettings(false);
    setStage('preparing');
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!mountedRef.current) return;
      if (!permission.granted) {
        fail(t.navLocationDenied, !permission.canAskAgain);
        return;
      }
      const accepted = await navigationController.showTermsAndConditionsDialog();
      if (!mountedRef.current) return;
      if (!accepted) {
        setStage('intro');
        return;
      }
      const status = await navigationController.init();
      if (status === NavigationSessionStatus.OK) sessionRef.current = true;
      if (!mountedRef.current) {
        if (sessionRef.current) void navigationController.cleanup();
        return;
      }
      if (status !== NavigationSessionStatus.OK) {
        fail(
          status === NavigationSessionStatus.NOT_AUTHORIZED
            ? t.navKeyRejected
            : status === NavigationSessionStatus.NETWORK_ERROR
              ? t.navNoNetwork
              : t.navFailed
        );
        return;
      }
      setOnLocationChanged(() => {
        fixRef.current = true;
        fixWaitersRef.current.splice(0).forEach((resolve) => resolve());
      });
      setOnArrival(() => {
        void navigationController.stopGuidance().catch(() => undefined);
        void navigationController.clearDestinations().catch(() => undefined);
        if (!mountedRef.current) return;
        setMessage(t.navArrived);
        setDestination(null);
        setStage('pick');
      });
      navigationController.startUpdatingLocation();
      setStage('pick');
    } catch {
      fail(t.navFailed);
    }
  }, [fail, navigationController, setOnArrival, setOnLocationChanged, t]);

  // Show the chosen place. Google bills each route request, so the route is
  // asked for only when the user presses Start.
  useEffect(() => {
    if (!map || stage !== 'pick') return;
    map.removeMarker(DESTINATION_MARKER);
    if (!destination) return;
    const position = { lat: destination.lat, lng: destination.lng };
    void map
      .addMarker({ id: DESTINATION_MARKER, position, title: destination.title })
      .catch(() => undefined);
    map.moveCamera({ target: position, zoom: 15 });
  }, [destination, map, stage]);

  const search = useCallback(async () => {
    const text = query.trim();
    if (!text) return;
    Keyboard.dismiss();
    setMessage('');
    const typed = parseCoordinates(text);
    if (typed) {
      setDestination(typed);
      return;
    }
    try {
      const [first] = await Location.geocodeAsync(text);
      const found = first
        ? toDestination(first.latitude, first.longitude, text)
        : null;
      if (!mountedRef.current) return;
      if (found) setDestination(found);
      else setMessage(t.navPlaceNotFound);
    } catch {
      if (mountedRef.current) setMessage(t.navPlaceNotFound);
    }
  }, [query, t]);

  const waitForFix = useCallback(
    () =>
      new Promise<void>((resolve) => {
        if (fixRef.current) {
          resolve();
          return;
        }
        fixWaitersRef.current.push(resolve);
        setTimeout(resolve, FIRST_FIX_TIMEOUT_MS);
      }),
    []
  );

  const start = useCallback(async () => {
    if (!destination) return;
    setMessage('');
    setStage('starting');
    try {
      await waitForFix();
      if (!mountedRef.current) return;
      const status = await navigationController.setDestination(
        {
          title: destination.title,
          position: { lat: destination.lat, lng: destination.lng },
        },
        {
          routingOptions: { travelMode: TravelMode.DRIVING },
          displayOptions: { showDestinationMarkers: true },
        }
      );
      if (!mountedRef.current) return;
      if (status !== RouteStatus.OK) {
        setMessage(
          status === RouteStatus.NETWORK_ERROR ||
            status === RouteStatus.ROUTING_TIMEOUT
            ? t.navNoNetwork
            : status === RouteStatus.LOCATION_DISABLED ||
                status === RouteStatus.LOCATION_UNKNOWN
              ? t.navNoLocation
              : status === RouteStatus.QUOTA_CHECK_FAILED
                ? t.navKeyRejected
                : t.navNoRoute
        );
        setStage('pick');
        return;
      }
      map?.removeMarker(DESTINATION_MARKER);
      await navigationController.setAudioGuidanceType(
        voiceOn ? AudioGuidance.VOICE_ALERTS_AND_GUIDANCE : AudioGuidance.SILENT
      );
      await navigationController.startGuidance();
      if (!mountedRef.current) return;
      setStage('guiding');
    } catch {
      if (!mountedRef.current) return;
      setMessage(t.navFailed);
      setStage('pick');
    }
  }, [destination, map, navigationController, t, voiceOn, waitForFix]);

  const stop = useCallback(async () => {
    try {
      await navigationController.stopGuidance();
      await navigationController.clearDestinations();
    } catch {
      // Already stopped.
    }
    if (mountedRef.current) setStage('pick');
  }, [navigationController]);

  const toggleVoice = useCallback(() => {
    const next = !voiceOn;
    setVoiceOn(next);
    void navigationController
      .setAudioGuidanceType(
        next ? AudioGuidance.VOICE_ALERTS_AND_GUIDANCE : AudioGuidance.SILENT
      )
      .catch(() => undefined);
  }, [navigationController, voiceOn]);

  const handleMapClick = useCallback(
    (point: LatLng) => {
      if (stage !== 'pick') return;
      const picked = toDestination(point.lat, point.lng, t.navPickedPoint);
      if (picked) {
        setMessage('');
        setDestination(picked);
      }
    },
    [stage, t.navPickedPoint]
  );

  const insets = useSafeAreaInsets();
  const isDark = theme.statusBarStyle === 'light';
  const showMap = stage === 'pick' || stage === 'starting' || stage === 'guiding';

  return (
    <View
      accessibilityViewIsModal
      style={[
        styles.root,
        {
          backgroundColor: theme.surface,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      {stage === 'guiding' ? null : (
        <ScreenHeader
          title={t.navigate}
          closeLabel={t.close}
          theme={theme}
          onClose={onClose}
        />
      )}

      {stage === 'pick' ? (
        <View style={[styles.search, { backgroundColor: theme.surface }]}>
          <View style={styles.searchField}>
            <Field
              theme={theme}
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => void search()}
              placeholder={t.navSearchPlaceholder}
              returnKeyType="search"
              autoCorrect={false}
            />
          </View>
          <IconButton
            icon={Search}
            label={t.navSearchPlaceholder}
            theme={theme}
            onPress={() => void search()}
          />
        </View>
      ) : null}

      {showMap ? (
        <NavigationView
          style={styles.map}
          mapColorScheme={isDark ? MapColorScheme.DARK : MapColorScheme.LIGHT}
          navigationNightMode={NavigationNightMode.AUTO}
          myLocationEnabled
          trafficEnabled
          onMapClick={handleMapClick}
          onMapViewControllerCreated={setMap}
        />
      ) : (
        <View style={[styles.center, { backgroundColor: theme.background }]}>
          {stage === 'preparing' ? (
            <>
              <ActivityIndicator size="large" color={theme.accent} />
              {slow ? (
                <Text style={[styles.text, { color: theme.text }]}>
                  {t.navSlow}
                </Text>
              ) : null}
            </>
          ) : (
            <>
              <Navigation size={44} color={theme.accent} />
              <Text style={[styles.text, { color: theme.text }]}>
                {stage === 'failed' ? message : t.navDisclosure}
              </Text>
              <Button
                label={
                  needsSettings
                    ? t.settings
                    : stage === 'failed'
                      ? t.retry
                      : t.navContinue
                }
                theme={theme}
                kind="primary"
                style={styles.wide}
                onPress={() => {
                  if (needsSettings) void Linking.openSettings();
                  else void prepare();
                }}
              />
            </>
          )}
        </View>
      )}

      {showMap ? (
        <View
          style={[
            styles.footer,
            { backgroundColor: theme.surface, borderTopColor: theme.border },
          ]}
        >
          <View style={styles.footerText}>
            <Text
              numberOfLines={2}
              style={[styles.place, { color: theme.text }]}
            >
              {message || destination?.title || t.navPickHint}
            </Text>
          </View>
          <IconButton
            icon={voiceOn ? Volume2 : VolumeX}
            label={voiceOn ? t.navVoiceOff : t.navVoiceOn}
            theme={theme}
            onPress={toggleVoice}
          />
          {stage === 'guiding' ? (
            <Button
              label={t.navStop}
              theme={theme}
              kind="danger"
              onPress={() => void stop()}
            />
          ) : (
            <Button
              label={stage === 'starting' ? t.navStarting : t.navStart}
              theme={theme}
              kind="primary"
              disabled={!destination || stage === 'starting'}
              onPress={() => void start()}
            />
          )}
        </View>
      ) : null}
    </View>
  );
};

export const NavigationScreen: React.FC<NavigationScreenProps> = (props) => (
  <NavigationProvider
    termsAndConditionsDialogOptions={{
      title: props.t.navTermsTitle,
      companyName: 'PaiVate',
    }}
    taskRemovedBehavior={TaskRemovedBehavior.QUIT_SERVICE}
  >
    <NavigationContent {...props} />
  </NavigationProvider>
);

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  searchField: { flex: 1 },
  map: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    padding: 28,
  },
  text: { fontSize: 16, lineHeight: 26, textAlign: 'center', width: '100%', maxWidth: 480 },
  wide: { alignSelf: 'stretch', maxWidth: 480 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerText: { flex: 1, minWidth: 0 },
  place: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
});
