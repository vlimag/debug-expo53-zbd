/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CURRENT_THEME } from '../constants/themes';

export const saveThemeToLocalStorage = async (t: string) => {
  if (t) {
    await AsyncStorage.setItem(CURRENT_THEME, t);
  }
};

export const getThemeFromLocalStorage = async (): Promise<any> => await AsyncStorage.getItem(CURRENT_THEME);
