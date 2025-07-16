import { isAndroid } from './is-platform';

export const NO_USER_AGENT = 'NO_USER_AGENT';
export const STORE_APP_URL = isAndroid
  ? 'market://details?id=io.zebedee.wallet'
  : 'itms-apps://itunes.apple.com/app/id1484394401';

export const WALLET = 'wallet';
