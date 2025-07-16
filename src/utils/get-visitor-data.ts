import AsyncStorage from '@react-native-async-storage/async-storage';

// Constants
import { VISITOR_DATA } from '../constants/fingerprint';

// Utils
import { safeJsonParse } from './string';
import { VisitorData } from '../types/fingerprint';

export const getVisitorData = async () => {
  try {
    const storedData = await AsyncStorage.getItem(VISITOR_DATA);
    if (storedData) {
      const data = safeJsonParse<VisitorData>(storedData);
      if ('visitorId' in data) {
        return data;
      }
    }
  } catch (err) {
    console.log('Error getting visitor data', err);
  }
  return { visitorId: '', vendorRequestId: '', timestamp: '' };
};
