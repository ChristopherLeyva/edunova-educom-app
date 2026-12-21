const { colors } = require('./constants/colors.ts');

module.exports = {
  name: 'Educom',
  slug: 'educom',
  version: '1.3.0-beta',
  scheme: 'educom',
  icon: './assets/images/icon.png',
  splash: {
    image: './assets/images/logo.png',
    resizeMode: 'contain',
    backgroundColor: colors.introBackground,
  },
  ios: {
    bundleIdentifier: 'com.edunova.educom',
    buildNumber: '11',
  },
  android: {
    package: 'com.edunova.educom',
    versionCode: 11,
    allowBackup: false,
    softwareKeyboardLayoutMode: 'resize',
  },
  experiments: { typedRoutes: true },
  plugins: [
    'expo-router',
    'expo-status-bar',
    'expo-secure-store',
    ['expo-splash-screen', {
      image: './assets/images/logo.png',
      imageWidth: 180,
      resizeMode: 'contain',
      backgroundColor: colors.introBackground,
      dark: { image: './assets/images/logo.png', backgroundColor: colors.introBackground },
    }],
    ['expo-build-properties', { ios: { useFrameworks: 'dynamic' } }],
    ['expo-image-picker', {
      photosPermission: 'Educom permite adjuntar una foto a una justificación.',
      cameraPermission: 'Educom permite tomar una foto para justificar una falta.',
      microphonePermission: false,
    }],
  ],
};
