import AsyncStorage from '@react-native-async-storage/async-storage';
import { TERMS_LOCAL_STORAGE } from '../constants/terms';

export const setShowTerms = async () => {
  try {
    await AsyncStorage.setItem(TERMS_LOCAL_STORAGE, 'true');
  } catch (error) {
    console.log('Error setting AsyncStorage for terms page');
  }
};

export const unsetShowTerms = async () => {
  try {
    await AsyncStorage.removeItem(TERMS_LOCAL_STORAGE);
  } catch (error) {
    console.log('Error removing AsyncStorage for Terms page');
  }
};

export const checkTerms = async () => {
  try {
    const setting = await AsyncStorage.getItem(TERMS_LOCAL_STORAGE);

    if (setting === 'true') {
      return true;
    }

    return false;
  } catch (error) {
    console.log('Error checking AsyncStorage for Terms page');
  }
};
