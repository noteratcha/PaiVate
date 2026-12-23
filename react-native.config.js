// Keep the Navigation SDK out of builds made without a Google Maps key.
const platforms = {};
if (!process.env.PAIVATE_MAPS_ANDROID_KEY) platforms.android = null;
if (!process.env.PAIVATE_MAPS_IOS_KEY) platforms.ios = null;

module.exports = {
  dependencies: {
    '@googlemaps/react-native-navigation-sdk': { platforms },
  },
};
