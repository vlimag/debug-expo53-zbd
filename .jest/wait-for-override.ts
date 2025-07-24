import { waitFor as _waitFor } from '@testing-library/react-native';
import { WaitForOptions } from '@testing-library/react-native/build/waitFor';

export const waitFor = (callback, options: WaitForOptions = {}) => {
  // Overwrite default options
  const mergedOptions = {
    timeout: 5000,
    ...options,
  };

  return _waitFor(callback, mergedOptions);
};
