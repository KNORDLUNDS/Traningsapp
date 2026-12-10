/**
 * Lägger hemliga nycklar från miljövariabler (EAS-secrets eller .env) ovanpå app.json,
 * så att de aldrig hamnar i git.
 *
 * GOOGLE_MAPS_ANDROID_API_KEY: krävs för att kartan ska visas i Android-appen från Google Play.
 * Skapa nyckeln i Google Cloud Console (Maps SDK for Android) och lägg in den med
 *   npx eas-cli@latest env:create --name GOOGLE_MAPS_ANDROID_API_KEY --value <nyckel> --visibility secret
 * iPhone använder Apple Maps och behöver ingen nyckel.
 */
module.exports = ({ config }) => {
  const key = process.env.GOOGLE_MAPS_ANDROID_API_KEY;
  if (!key) return config;
  return {
    ...config,
    plugins: config.plugins.map((p) =>
      p === 'react-native-maps' ? ['react-native-maps', { androidGoogleMapsApiKey: key }] : p,
    ),
  };
};
