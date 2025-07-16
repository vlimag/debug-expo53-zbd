import { Linking, Platform } from 'react-native';
import { PLATFORM_IOS } from '../../constants/platform';
import { toastError } from '../toast';

export const isAppBrowserUrl = (url) => {
  if (Platform.OS === PLATFORM_IOS && url.includes('apps.apple.com')) {
    return false;
  }

  if (url?.startsWith('http')) {
    return true;
  }

  return false;
};

export const openLink = (url) => {
  Linking.canOpenURL(url).then((supported) => {
    if (supported) {
      Linking.openURL(url);
    } else {
      toastError('Cannot open URLs of this type. Try again.');
    }
  });
};

export const goToUrl = (url, title, loadWebpage, injectedJS, onMessage) => {
  if (url) {
    if (Platform.OS === PLATFORM_IOS && url.includes('apps.apple.com')) {
      openLink(url);
      return;
    }

    if (url?.startsWith('http')) {
      loadWebpage(url, title, false, injectedJS, onMessage);
      return;
    }

    openLink(url);
  }
};
