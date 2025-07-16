import Tyrads from '@tyrads.com/tyrads-sdk';
import { Linking } from 'react-native';

// Utils
import { toastError } from '../utils/toast';
import { getVisitorData } from '../utils/get-visitor-data';

// Constants
import { CONFIG_ENV } from '../config/env';

let isInitialized = false;

export const initTyrSDK = ({ userId }: { userId: string }) => {
  try {
    if (!isInitialized) {
      Tyrads.init(CONFIG_ENV.TYR_API_KEY, CONFIG_ENV.TYR_API_SECRET);
      Tyrads.loginUser(userId);
      isInitialized = true;
    }
  } catch (err) {
    console.log('[initTyrSDK] Error initializing Tyr SDK', err);
  }
};

export const showTyrOffers = async ({
  userId,
  useSdk,
  appsflyerId,
}: {
  userId: string;
  useSdk: boolean;
  appsflyerId: string;
}) => {
  try {
    if (!useSdk) {
      const { visitorId } = await getVisitorData();
      return Linking.openURL(
        `https://websdk.tyrads.com/?apiKey=${CONFIG_ENV.TYR_API_KEY}&apiSecret=${CONFIG_ENV.TYR_API_SECRET}&userID=${userId}&platform=web&av=3&userID=${userId}&sub3=${visitorId}&sub4=${appsflyerId}`
      );
    }

    if (!isInitialized) initTyrSDK({ userId });
    return Tyrads.showOffers();
  } catch (err) {
    console.log('[showTyrOffers] Error showing Tyr offers', err);
    toastError('Something went wrong showing Tyr offers');
  }
};
