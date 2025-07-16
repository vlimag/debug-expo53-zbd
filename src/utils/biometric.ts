/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { BOTH, TOUCHID, FACEID, BIO_ID_ENABLED } from '../constants/biometric';

export const getHasHardware: (...args: Array<any>) => any = () => LocalAuthentication.hasHardwareAsync();

export const getIsEnrolled: (...args: Array<any>) => any = () => LocalAuthentication.isEnrolledAsync();

export const getBioMetricType: (...args: Array<any>) => any = async () => {
  const supported = await LocalAuthentication.supportedAuthenticationTypesAsync();

  if (supported.length === 1) {
    if (supported[0] === 2) {
      return FACEID;
    }

    return TOUCHID;
  }

  if (supported.length === 2) {
    return BOTH;
  }

  return null;
};

const getBioIdKey = (userId: string) => `${userId}:${BIO_ID_ENABLED}`;

export const localSetBioIdEnabled: (...args: Array<any>) => any = async (userId: string, isEnabled: boolean) =>
  AsyncStorage.setItem(getBioIdKey(userId), JSON.stringify(isEnabled));

export const localGetBioIdEnabled: (...args: Array<any>) => any = async (userId: string) => {
  const isEnabled = await AsyncStorage.getItem(getBioIdKey(userId));
  const parsed = JSON.parse(isEnabled);

  // if this device never set bioId
  if (parsed === null) {
    const hasHardwareDevice = await getHasHardware();
    const isEnrolled = await getIsEnrolled();

    if (hasHardwareDevice && isEnrolled) {
      await localSetBioIdEnabled(userId, true);
      return true;
    }

    await localSetBioIdEnabled(userId, false);
    return false;
  }

  return parsed;
};

export const authorizeAction: (...args: Array<any>) => any = async (userId: string, message: string) => {
  const isEnabled = await localGetBioIdEnabled(userId);

  // if bioId is not enabled, just bypass the authentication
  if (!isEnabled) {
    return {
      success: true,
      error: null,
    };
  }

  // @ts-ignore
  const { success, error } = await LocalAuthentication.authenticateAsync({
    promptMessage: message,
  });
  return {
    success,
    error,
  };
};
