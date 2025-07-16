import { Platform } from 'react-native';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import { PLATFORM_ANDROID } from '../constants/platform';
import { CONFIG_ENV } from './env';
import { BITSTAMP_TYPE, DISCORD_TYPE, GOOGLE_TYPE, APPLE_TYPE } from '../constants/auth';

const isAndroid = Platform.OS === PLATFORM_ANDROID;
export const GOOGLE_CLIENT_ID = isAndroid ? CONFIG_ENV.GOOGLE_ANDROID_CLIENT_ID : CONFIG_ENV.GOOGLE_IOS_CLIENT_ID;
// NOTE: https://developers.google.com/identity/protocols/oauth2/native-app?authuser=2#ios
const GOOGLE_REDIRECT_URI = isAndroid
  ? 'io.zebedee.wallet:/oauthredirect'
  : `${CONFIG_ENV.GOOGLE_IOS_CLIENT_ID.split('.').reverse().join('.')}:/oauthredirect`;

export const bitstampBaseUrl = CONFIG_ENV.BITSTAMP_BASE_URL;

export const discordBaseUrl = CONFIG_ENV.DISCORD_BASE_URL;

export const OAUTH_CONFIG = {
  [DISCORD_TYPE]: {
    clientId: CONFIG_ENV.DISCORD_CLIENT_ID,
    redirectUrl: 'io.zebedee.wallet://oauthredirect',
    scopes: ['email', 'identify'],
    serviceConfiguration: {
      authorizationEndpoint: `${discordBaseUrl}/api/oauth2/authorize`,
      tokenEndpoint: `${discordBaseUrl}/api/oauth2/token`,
    },
  },
  [GOOGLE_TYPE]: {
    issuer: 'https://accounts.google.com',
    clientId: GOOGLE_CLIENT_ID,
    redirectUrl: GOOGLE_REDIRECT_URI,
    scopes: ['profile', 'email'],
  },
  [BITSTAMP_TYPE]: {
    clientId: CONFIG_ENV.BITSTAMP_CLIENT_ID,
    scopes: ['zbd:topup', 'zbd:user_info'],
    redirectUrl: 'io.zebedee.wallet://oauthredirect',
    serviceConfiguration: {
      authorizationEndpoint: `${bitstampBaseUrl}/api/oauth2/authorize/`,
      tokenEndpoint: `${bitstampBaseUrl}/api/oauth2/token/`,
    },
  },
  [APPLE_TYPE]: {
    requestedOperation: appleAuth.Operation.LOGIN,
    scopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
  },
};
