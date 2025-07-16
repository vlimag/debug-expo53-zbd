import AsyncStorage from '@react-native-async-storage/async-storage';

// Constants
import { HIDDEN_PROMOS_KEY } from '../constants/promo-card';

const getAllHiddenPromos = async (): Promise<string | null> => {
  return JSON.parse((await AsyncStorage.getItem(HIDDEN_PROMOS_KEY)) ?? null) ?? {};
};

export const setHidePromo = async (userId: string, promoId: string) => {
  const data = (await getAllHiddenPromos()) ?? {};
  if (data[userId]) data[userId][promoId] = true;
  else data[userId] = { [promoId]: true };
  return await AsyncStorage.setItem(HIDDEN_PROMOS_KEY, JSON.stringify(data));
};

export const getHiddenPromosForUserId = async (userId: string): Promise<string | null> => {
  const data = JSON.parse((await AsyncStorage.getItem(HIDDEN_PROMOS_KEY)) ?? null) ?? {};
  return data[userId];
};
