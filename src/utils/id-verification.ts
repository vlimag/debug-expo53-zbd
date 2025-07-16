import AsyncStorage from '@react-native-async-storage/async-storage';

// Constants
import { HAS_ID_VERIFIED_KEY } from '../constants/id-verification';
import { EventProviders } from '../constants/analytics';

// Analytics
import { trackIsIdVerified } from '../analytics/mixpanel/events';

const setSentIsVerifiedEvent: () => Promise<void> = async () => await AsyncStorage.setItem(HAS_ID_VERIFIED_KEY, 'true');

const getSentIsVerifiedEvent: () => Promise<string> = async () => await AsyncStorage.getItem(HAS_ID_VERIFIED_KEY);

export const handleIsVerifiedEvent = async ({ isIdVerified }: { isIdVerified: boolean }) => {
  if (isIdVerified && !(await getSentIsVerifiedEvent())) {
    trackIsIdVerified({
      analyticsTargets: [EventProviders.AppsFlyer, EventProviders.Firebase, EventProviders.Facebook],
    });
    await setSentIsVerifiedEvent();
  }
};
