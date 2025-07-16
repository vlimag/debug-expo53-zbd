/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import { NEW_BUTTONS_KEY } from '../constants/navigation';

export const getHideNewButton: (route: string) => Promise<string | null> = async (route) =>
  await AsyncStorage.getItem(`${NEW_BUTTONS_KEY}-${route}`);

export const setHideNewButton = async (route: string) =>
  await AsyncStorage.setItem(`${NEW_BUTTONS_KEY}-${route}`, 'true');
