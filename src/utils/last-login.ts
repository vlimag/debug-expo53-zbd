import AsyncStorage from '@react-native-async-storage/async-storage';
import type { OAUTH_TYPE } from '../types/account/oauth';

export const saveLastLogin = (lastLogin: OAUTH_TYPE | 'email') => {
  AsyncStorage.setItem('@last-login', lastLogin);
};

export const retrieveLastLogin = async () => {
  const lastLogin = await AsyncStorage.getItem('@last-login');
  return lastLogin;
};
