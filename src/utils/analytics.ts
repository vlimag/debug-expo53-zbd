import ReactNativeIdfaAaid, { AdvertisingInfoResponse } from '@sparkfabrik/react-native-idfa-aaid';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { INTERCOM_IDENTIFIED_LOGIN } from '../constants/notification';
import { SUCCESS_ADS_CONFIG_CACHE_KEY } from '../constants/analytics';

export const getAdId = async (): Promise<string | null> => {
  try {
    const res: AdvertisingInfoResponse = await ReactNativeIdfaAaid.getAdvertisingInfo();
    if (!res) return null;
    return !res.isAdTrackingLimited ? res.id : null;
  } catch (err) {
    console.log('Error getting advertise id:', err);
    return null;
  }
};

// From itercom docs, we dont need to login users on every app launch
export const setLoggedInterconIdentified: () => any = async () =>
  await AsyncStorage.setItem(INTERCOM_IDENTIFIED_LOGIN, 'true');

export const getLoggedInterconIdentified: () => any = async (): Promise<string> =>
  await AsyncStorage.getItem(INTERCOM_IDENTIFIED_LOGIN);

export const removeLoggedInterconIdentified: () => any = async (): Promise<void> =>
  await AsyncStorage.removeItem(INTERCOM_IDENTIFIED_LOGIN);

// From itercom docs, we dont need to login users on every app launch
export const setSuccessAdsConfig: () => any = async () =>
  await AsyncStorage.setItem(SUCCESS_ADS_CONFIG_CACHE_KEY, 'true');

export const getSuccessAdsConfig: () => any = async (): Promise<string> =>
  await AsyncStorage.getItem(SUCCESS_ADS_CONFIG_CACHE_KEY);
