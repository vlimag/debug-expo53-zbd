/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

// Constants
import { PN_APP_WOKE_UP_CACHE_KEY } from '../constants/cache';

export const setAppWokeUpFromPn: () => void = async () => await AsyncStorage.setItem(PN_APP_WOKE_UP_CACHE_KEY, 'true');

export const getAppWokeUpFromPn = async (): Promise<string | null> =>
  await AsyncStorage.getItem(PN_APP_WOKE_UP_CACHE_KEY);

export const removeAppWokeUpFromPn: () => void = async (): Promise<void> =>
  await AsyncStorage.removeItem(PN_APP_WOKE_UP_CACHE_KEY);
