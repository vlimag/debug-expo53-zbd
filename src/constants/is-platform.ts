import { Platform } from 'react-native';

// Constants
import { PLATFORM_ANDROID, PLATFORM_IOS } from './platform';

export const isAndroid = Platform.OS === PLATFORM_ANDROID;
export const isIOS = Platform.OS === PLATFORM_IOS;
