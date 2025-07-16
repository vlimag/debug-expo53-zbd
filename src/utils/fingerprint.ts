import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from 'dayjs';

// Constants
import { FINGERPRINT_DATE } from '../constants/fingerprint';
import { FINGERPRINT_TRIES_HISTORY } from '../constants/earn';
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';

export const setLastFingerprint: (...args: Array<any>) => any = async (date: string) => {
  try {
    await AsyncStorage.setItem(FINGERPRINT_DATE, date);
  } catch (err) {
    newRelicLog({
      message: 'Failed to store fingerprint data',
      eventName: 'app_fingerprint_store_error',
      level: NewRelicLogLevel.Error,
      error: err,
    });
    throw Error(err);
  }
};

export const getLastFingerprint: (...args: Array<any>) => any = async (): Promise<string> => {
  try {
    return await AsyncStorage.getItem(FINGERPRINT_DATE);
  } catch (err) {
    newRelicLog({
      message: 'Failed to read fingerprint data',
      eventName: 'app_fingerprint_read_error',
      level: NewRelicLogLevel.Error,
      error: err,
    });
    throw Error(err);
  }
};

export const getCanRetryFingerprint = async () => {
  try {
    const lastFingerprintTries = JSON.parse((await AsyncStorage.getItem(FINGERPRINT_TRIES_HISTORY)) ?? '[]') ?? [];

    const numberOfTriesLast24h = lastFingerprintTries.filter((time) => dayjs().diff(dayjs(time), 'hours') < 24).length;

    if (numberOfTriesLast24h >= 3) return [false, lastFingerprintTries[0]];

    return [true, null];
  } catch (err) {
    newRelicLog({
      message: 'Failed to get last fingerprint',
      eventName: 'app_fingerprint_get_last_error',
      level: NewRelicLogLevel.Error,
      error: err,
    });
    throw Error(err);
  }
};

export const storeFingerprintRetry = async () => {
  try {
    const lastFingerprintTries = JSON.parse((await AsyncStorage.getItem(FINGERPRINT_TRIES_HISTORY)) ?? '[]') ?? [];

    lastFingerprintTries.unshift(Date.now());

    // remove last element if length > 3 (3 tries every 24h)
    if (lastFingerprintTries.length > 3) {
      lastFingerprintTries.splice(3);
    }

    await AsyncStorage.setItem(FINGERPRINT_TRIES_HISTORY, JSON.stringify(lastFingerprintTries));
  } catch (err) {
    newRelicLog({
      message: 'Failed to store fingerprint retry',
      eventName: 'app_fingerprint_retry_store_error',
      level: NewRelicLogLevel.Error,
      error: err,
    });
    throw Error(err);
  }
};
