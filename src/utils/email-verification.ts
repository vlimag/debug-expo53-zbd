import AsyncStorage from '@react-native-async-storage/async-storage';

// Constants
import { EMAIL_CONFIRMATION_CODE_CACHE_KEY } from '../constants/referral-code';

// Services
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';

export const getEmailConfirmationCode = async (): Promise<string | null> => {
  try {
    const data = JSON.parse(await AsyncStorage.getItem(EMAIL_CONFIRMATION_CODE_CACHE_KEY));
    // check the cache data belongs to the current userId
    if (data) return data.code ?? null;
  } catch (err) {
    newRelicLog({
      message: 'Failed to get email confirmation code from cache',
      eventName: 'app_email_confirmation_cache_error',
      level: NewRelicLogLevel.Error,
      error: err,
    });
  }
  return null;
};

export const storeEmailConfirmationCode = async (code: string) => {
  try {
    await AsyncStorage.setItem(EMAIL_CONFIRMATION_CODE_CACHE_KEY, JSON.stringify({ code }));
  } catch (err) {
    return null;
  }
};
