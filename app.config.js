import 'dotenv/config';

const packageInfo = require('./package.json');

// Defaults to production in case secrets are missing.
const ENV =
  // eslint-disable-next-line no-nested-ternary
  process.env.APP_VARIANT === 'qa' ? 'voltorb' : process.env.APP_VARIANT === 'dev' ? 'x1' : 'api';

const BUNDLE_ID =
  process.env.APP_VARIANT === 'qa'
    ? 'io.zebedee.qa.wallet'
    : process.env.APP_VARIANT === 'dev'
    ? 'io.zebedee.dev.wallet'
    : process.env.APP_VARIANT === 'preview'
    ? 'io.zebedee.preview.wallet'
    : 'io.zebedee.wallet';

const SCHEME =
  process.env.APP_VARIANT === 'qa'
    ? 'zebedeewallet-qa'
    : process.env.APP_VARIANT === 'dev'
    ? 'zebedeewallet-dev'
    : process.env.APP_VARIANT === 'preview'
    ? 'zebedeewallet-preview'
    : 'zebedeewallet';

const BASE_URL = `https://${ENV}.zebedee.io`;

export default {
  expo: {
    name: 'zbd-mobile-wallet',
    owner: 'zbdmobilewallet',
    slug: 'zbd-mobile-wallet',
    scheme: SCHEME,
    runtimeVersion: packageInfo.version.split('.').slice(0, 2).join('.'),
    // runtimeVersion: `${packageInfo.version.split('.').slice(0, 2).join('.')}-${profile}`,
    version: packageInfo.version,
    orientation: 'portrait',
    icon: './assets/icon.png',
    // updates: {
    //   url: 'https://u.expo.dev/bedae624-1335-4924-bd9d-8d877199ca7a',
    //   // url: `https://${profile !== 'production' ? 'dev-' : ''}ota.zbdapp.zbd.gg/api/manifest`,
    // },
    ios: {
      bundleIdentifier: BUNDLE_ID,
      associatedDomains: ['applinks:zbd.gg'],
      jsEngine: 'hermes',
      supportsTablet: true,
      appStoreUrl: 'https://apps.apple.com/us/app/zebedee-play-and-earn-bitcoin/id1484394401',
      backgroundColor: '#0D0F1B',
    },
    android: {
      package: 'io.zebedee.wallet',
      intentFilters: [
        {
          action: 'VIEW',
          autoVerify: true,
          data: [
            {
              scheme: 'https',
              host: 'zbd.gg',
            },
          ],
          category: ['BROWSABLE', 'DEFAULT'],
        },
      ],
      jsEngine: 'hermes',
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#0D0F1B',
      },
      playStoreUrl: 'https://play.google.com/store/apps/details?id=io.zebedee.wallet',
    },
    web: {
      favicon: './assets/favicon.png',
    },
    hooks: {
      postPublish: [
        {
          file: 'sentry-expo/upload-sourcemaps',
          config: {
            organization: 'zebedeeio',
            project: 'zbd-app-react-native',
            authToken: 'db5dddcad8a94fad9811069c6cf81cb5691de218024a48b197335791a061918f',
          },
        },
      ],
    },
    extra: {
      eas: {
        projectId: 'bedae624-1335-4924-bd9d-8d877199ca7a',
      },
      // SECRETS
      appVariant: process.env.APP_VARIANT,
      bitStampClientId: process.env.BITSTAMP_CLIENT_ID ?? '',
      bitStampClientIdDev: process.env.BITSTAMP_CLIENT_ID_DEV ?? '',
      discordClientId: process.env.DISCORD_CLIENT_ID ?? '',
      googleIosClientId: process.env.GOOGLE_IOS_CLIENT_ID ?? '',
      googleAndroidClientId: process.env.GOOGLE_ANDROID_CLIENT_ID ?? '',
      // VARS
      apiBase: `${BASE_URL}/api/internal/v1`,
      publicApi: `${BASE_URL}/api/public/v1`,
      wsBase: `wss://${ENV}.zebedee.io/api/internal/v1/subscribe`,
      appVersion: packageInfo.version,
      unleashProxyUrl: `${BASE_URL}/unleash/proxy`,
    },
    plugins: [
      'expo-font',
      [
        '@sentry/react-native/expo',
        {
          url: 'https://sentry.io/',
          project: 'zbd-app-react-native',
          organization: 'zebedeeio',
        },
      ],
    ],
  },
};
