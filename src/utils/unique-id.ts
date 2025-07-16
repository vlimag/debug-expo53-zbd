import AsyncStorage from '@react-native-async-storage/async-storage';

// Types
import { generateSessionId } from '../types/generate-session-id';

const UNIQUE_DEVICE_ID_KEY = 'UNIQUE_DEVICE_ID_KEY';

export const getUniqueDeviceId: (...args: Array<any>) => any = async () => {
  let deviceId = await AsyncStorage.getItem(UNIQUE_DEVICE_ID_KEY);
  if (deviceId) return deviceId;
  if (!deviceId) {
    deviceId = generateSessionId().sessionId;
    await AsyncStorage.setItem(UNIQUE_DEVICE_ID_KEY, deviceId);
    return deviceId;
  }
};
