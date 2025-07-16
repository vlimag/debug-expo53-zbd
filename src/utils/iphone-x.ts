import { Dimensions, Platform } from 'react-native';
import { PLATFORM_IOS } from '../constants/platform';

export const isIPhoneXSize = (dim) => {
  return dim.height === 812 || dim.width === 812;
};

export const isIPhoneXrSize = (dim) => {
  return dim.height === 896 || dim.width === 896;
};

const getReliableDimensions = () => {
  const fallback = Dimensions.get('window');

  const validWidth = fallback.width && fallback.width > 0 ? fallback.width : 375; // iPhone default
  const validHeight = fallback.height && fallback.height > 0 ? fallback.height : 667; // iPhone default

  return { width: validWidth, height: validHeight };
};

export const isIphoneX = () => {
  const dim = getReliableDimensions();
  return Platform.OS === PLATFORM_IOS && (isIPhoneXSize(dim) || isIPhoneXrSize(dim));
};
