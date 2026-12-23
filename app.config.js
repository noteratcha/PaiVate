// Turn-by-turn navigation (Google Navigation SDK) is added only when a Google
// Maps key is given at build time. Without a key the app has no Navigation SDK
// and no location permission. Keys never go into the repository.
const LOCATION_PERMISSIONS = [
  'android.permission.ACCESS_FINE_LOCATION',
  'android.permission.ACCESS_COARSE_LOCATION',
];
// The Navigation SDK asks for this one, but guidance is started on screen and
// kept alive by its foreground service, so it is not needed.
const BACKGROUND_LOCATION = 'android.permission.ACCESS_BACKGROUND_LOCATION';
const LOCATION_REASON =
  'PaiVate uses your location to show the way while you navigate.';

module.exports = ({ config }) => {
  const androidKey = process.env.PAIVATE_MAPS_ANDROID_KEY || '';
  const iosKey = process.env.PAIVATE_MAPS_IOS_KEY || '';
  const next = {
    ...config,
    extra: {
      ...config.extra,
      navigation: { android: Boolean(androidKey), ios: Boolean(iosKey) },
    },
  };
  if (!androidKey && !iosKey) return next;

  next.plugins = [
    ...(config.plugins || []),
    '@googlemaps/react-native-navigation-sdk',
    ['expo-build-properties', { android: { kotlinVersion: '2.3.21' } }],
  ];
  if (androidKey) {
    next.android = {
      ...config.android,
      config: { googleMaps: { apiKey: androidKey } },
      permissions: [...(config.android.permissions || []), ...LOCATION_PERMISSIONS],
      blockedPermissions: [
        ...config.android.blockedPermissions.filter(
          (name) => !LOCATION_PERMISSIONS.includes(name)
        ),
        BACKGROUND_LOCATION,
      ],
    };
  }
  if (iosKey) {
    next.ios = {
      ...config.ios,
      deploymentTarget: '17.0',
      config: { googleMapsApiKey: iosKey },
      infoPlist: {
        ...config.ios.infoPlist,
        NSLocationWhenInUseUsageDescription: LOCATION_REASON,
        NSLocationAlwaysAndWhenInUseUsageDescription: LOCATION_REASON,
        NSMotionUsageDescription: 'Used to keep your position accurate while you navigate.',
        UIBackgroundModes: ['audio', 'location'],
      },
    };
  }
  return next;
};
