import { Platform } from 'react-native';
import { version } from '../../package.json';
import { CONFIG_ENV } from '../config/env';

export const Z_CLIENT_MOBILE_WALLET = 'mobile-wallet';

export const getUserAgent = () => `ZEBEDEE-App/${version} ${Platform.OS}`;

export const getDefaultHeaders = () => ({
  'Content-Type': 'application/json',
  Accept: 'application/json',
  'User-Agent': getUserAgent(),
  'z-client': Z_CLIENT_MOBILE_WALLET,
  'z-client-version': version,
});

export const authorizedRoutes = [CONFIG_ENV.MY_USER_ENDPOINT, CONFIG_ENV.MY_WALLET_ENDPOINT];

export const GET_METHOD = 'GET';

export const POST_METHOD = 'POST';

export const PATCH_METHOD = 'PATCH';

export const DELETE_METHOD = 'DELETE';

export const UNSUPPORTED_REGION_HTML = 'from an unsupported region';

export const USER_TYPE_TAG_HEADER = 'user-type-tag';

export enum backendTarget {
  platform = 'platform',
  magneto = 'magneto',
  platformAuth = 'platformAuth',
}
