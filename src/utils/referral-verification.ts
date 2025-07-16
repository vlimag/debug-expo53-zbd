import AsyncStorage from '@react-native-async-storage/async-storage';

// Services
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';

// Constants
import { REFERRAL_CODE_CACHE_KEY } from '../constants/referral-code';

export const getUsersReferralCode = async (userId: string): Promise<string | null> => {
  try {
    const data = JSON.parse(await AsyncStorage.getItem(REFERRAL_CODE_CACHE_KEY));

    // check the cache data belongs to the current userId
    if (data && data.userId === userId) return data.referralCode ?? null;
  } catch (err) {
    newRelicLog({
      eventName: 'app_get_users_referral_code_failed',
      message: 'Failed to store REFERRAL_CODE_CACHE_KEY: ',
      error: err,
      ...err,
      level: NewRelicLogLevel.Error,
    });
  }
  return null;
};

export const storeUsersReferralCode = async (userId: string, referralCode: string) => {
  try {
    await AsyncStorage.setItem(REFERRAL_CODE_CACHE_KEY, JSON.stringify({ userId, referralCode }));
  } catch (err) {
    return null;
  }
};
