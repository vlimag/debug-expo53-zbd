import { Z_CLIENT_MOBILE_WALLET } from '../constants/api';
import { CONFIG_ENV } from './env';

export const unleashConfig = {
  url: CONFIG_ENV.UNLEASH_PROXY_URL,
  clientKey: Z_CLIENT_MOBILE_WALLET,
  appName: Z_CLIENT_MOBILE_WALLET,
};
