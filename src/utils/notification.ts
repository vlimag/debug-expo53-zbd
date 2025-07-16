/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { Platform, PermissionsAndroid, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSystemVersion } from 'react-native-device-info';
import PushNotificationIOS from '@react-native-community/push-notification-ios';
import PushNotification from 'react-native-push-notification';

// Constants
import {
  PUSH_NOTIFICATIONS_KEY,
  PUSH_NOTIFICATIONS_STATUS,
  REQUEST_NOTIFICATIONS_DATA,
  SESSION_COUNT_KEY,
} from '../constants/notification';
import { AUTH_HOME_ROUTE } from '../constants/routes';
import { PLATFORM_ANDROID } from '../constants/platform';

// Services
import { localNotificationService } from '../services/notifications';
import { handleLocalOpenNotification } from '../services/notifications/notification-action-handler';

// if index === 0 ? means either the user is on the tab navigator, or on the auth routes.
// then we should verify for inner routes and get accordingly
// if index not equal to 0, we can just get the route based on index
export const getRouteName = (navigationState: Record<string, any>): string => {
  if (
    navigationState?.index === 0 &&
    !navigationState?.routes?.[0]?.state?.routeNames?.[navigationState?.routes?.[0]?.state?.index]
  )
    return navigationState?.routes?.[navigationState?.index]?.name;
  if (
    navigationState?.index === 0 &&
    navigationState?.routes?.[0]?.state?.routeNames?.[navigationState?.routes?.[0]?.state?.index]
  )
    return navigationState?.routes?.[0]?.state?.routeNames?.[navigationState?.routes?.[0]?.state?.index];
  return navigationState?.routes?.[navigationState?.index]?.name || AUTH_HOME_ROUTE;
};
// triggers native popup on Android (>7), redirects to ZBD's native settings page on iOS
export const enablePushNotifications = async (cb?: (enabled: boolean) => void) => {
  if (Platform.OS === PLATFORM_ANDROID && parseInt(getSystemVersion()) > 7) {
    try {
      const res = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS, {
        ...REQUEST_NOTIFICATIONS_DATA,
      });

      if (res === PUSH_NOTIFICATIONS_STATUS.NEVER_ASK_AGAIN) {
        cb && cb(false);
        Linking.openSettings();
      }

      if (res === PUSH_NOTIFICATIONS_STATUS.DENIED && cb) cb(false);

      // refresh our UI if user granted notification permission
      if (res === PUSH_NOTIFICATIONS_STATUS.GRANTED && cb) cb(true);
    } catch (error) {
      console.log('Error occurred while requesting notification permission:', error);
    }
  } else {
    PushNotificationIOS.checkPermissions((permissions) => {
      if (permissions.alert || permissions.badge || permissions.sound) {
        console.log('Notifications are enabled');
      } else {
        Linking.openSettings();
      }
    });
  }

  cb && cb(false);
};

export const setHasSeenInitialPnPrompt = async () => await AsyncStorage.setItem(PUSH_NOTIFICATIONS_KEY, 'true');

export const getHasSeenInitialPnPrompt = async () => await AsyncStorage.getItem(PUSH_NOTIFICATIONS_KEY);

export const checkHasPushNotificationsEnabled = () =>
  new Promise((resolve) =>
    PushNotification.checkPermissions((notificationSettings) => {
      resolve(Boolean(notificationSettings.alert));
    })
  );

const checkAndRequestNotificationPermissions = async (sessionCount: number) => {
  if ([3, 10, 20].includes(sessionCount)) {
    const permissionGranted = await localNotificationService.hasAskedForPermissions();
    if (!permissionGranted) {
      localNotificationService.configure({ onRequested: () => {}, onOpenNotification: handleLocalOpenNotification });
    }
  }
};

const getSessionCount = async () => {
  const sessionCount = await AsyncStorage.getItem(SESSION_COUNT_KEY);
  return sessionCount ? parseInt(sessionCount, 10) : 0;
};

const getAndIncrementSessionCount = async () => {
  const sessionCount = await getSessionCount();
  const newSessionCount = sessionCount + 1;
  await AsyncStorage.setItem(SESSION_COUNT_KEY, newSessionCount.toString());
  return newSessionCount;
};

const handlePNAppLaunch = async () => {
  const sessionCount = await getAndIncrementSessionCount();
  if (sessionCount > 20) return; // no need to check for permissions after 20 sessions
  await checkAndRequestNotificationPermissions(sessionCount);
};

export { handlePNAppLaunch };
