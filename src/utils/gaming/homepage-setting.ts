import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { PLATFORM_IOS } from '../../constants/platform';

export const setHideSetting = async () => {
  try {
    await AsyncStorage.setItem('@GamesModule', 'true');
  } catch (error) {
    console.log('Error setting AsyncStorage for games module');
  }
};

export const unsetHideSetting = async () => {
  try {
    await AsyncStorage.removeItem('@GamesModule');
  } catch (error) {
    console.log('Error removing AsyncStorage for games module');
  }
};

export const checkHideSetting = async () => {
  try {
    const setting = await AsyncStorage.getItem('@GamesModule');

    if (setting === 'true') {
      return true;
    }

    return false;
  } catch (error) {
    console.log('Error checking AsyncStorage for games module');
  }
};

export const filterDate = (section) => {
  const now = new Date().getTime();
  return (section.start_date ? section.start_date <= now : false) && (!section.end_date || section.end_date >= now);
};

export const filterHide = (section) => {
  const link = Platform.OS === PLATFORM_IOS ? section.ios_redirect_url : section.android_redirect_url;
  if (filterDate(section) && !!link) return true;
  return false;
};

export const filterOS = (section) => {
  if (section.os?.name?.toLowerCase() === 'both' || section.os?.name?.toLowerCase() === Platform.OS) return true;
  return false;
};

export const filterCountry = (section, country) => {
  if (section.country?.name?.toLowerCase() === 'all' || section.country?.name === country) return true;
  return false;
};
// pushes "null" values to the end
export const sortByPriority = (a, b) => (a.priority ?? -1) - (b.priority ?? -1);
