/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { JWT_TOKEN, FCM_TOKEN } from '../constants/jwt';
// Auth Token
export const localSaveToken = async (t: string) => {
  if (t) {
    await AsyncStorage.setItem(JWT_TOKEN, t);
  }
};

export const localGetToken: (...args: Array<any>) => any = async () => {
  // iOS implementation for RNSecureKeyStore throws an error
  // for a key that doesn't present
  // So we're going to catch error and return null
  try {
    return await AsyncStorage.getItem(JWT_TOKEN);
  } catch (error) {
    console.log('Failed to get value from RNSecureKeyStore', error);
    return null;
  }
};

export const localClearToken: (...args: Array<any>) => any = async () => await AsyncStorage.removeItem(JWT_TOKEN);

export const localSetFCMToken = async (t: string) => {
  if (t) {
    await AsyncStorage.setItem(FCM_TOKEN, t);
  }
};

export const localGetFCMToken: (...args: Array<any>) => any = async () => {
  // iOS implementation for RNSecureKeyStore throws an error
  // for a key that doesn't present
  // So we're going to catch error and return null
  try {
    return await AsyncStorage.getItem(FCM_TOKEN);
  } catch (error) {
    console.log('Failed to get value from RNSecureKeyStore', error);
    return null;
  }
};

export const localClearFCMToken: (...args: Array<any>) => any = async () => AsyncStorage.removeItem(FCM_TOKEN);
