import { Linking } from 'react-native';

// Constants
import { CONFIG_ENV } from '../config/env';

export const goToBitlabsOffers = (userId: string) => {
  try {
    Linking.openURL(`https://web.bitlabs.ai/?uid=${userId}&token=${CONFIG_ENV.BITLABS_API_TOKEN}&display_mode=offers`);
  } catch (err) {
    console.log('Failed to open Bitlabs Offers', err);
  }
};
