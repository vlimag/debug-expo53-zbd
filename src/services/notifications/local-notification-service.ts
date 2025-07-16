import PushNotification from 'react-native-push-notification';
import PushNotificationIOS from '@react-native-community/push-notification-ios';
import { getSystemVersion } from 'react-native-device-info';
import { PermissionsAndroid, Platform } from 'react-native';
import { firebase } from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Constants
import { PLATFORM_ANDROID, PLATFORM_IOS } from '../../constants/platform';
import {
  CHANNEL_ID,
  PUSH_NOTIFICATIONS_KEY,
  PUSH_NOTIFICATIONS_STATUS,
  REQUEST_NOTIFICATIONS_DATA,
} from '../../constants/notification';

class LocalNotificationService {
  lastId = 0;
  configure = ({
    onOpenNotification,
    onRequested,
  }: {
    onOpenNotification: (payload: Record<string, any>) => void;
    onRequested?: () => void;
  }) => {
    PushNotification.createChannel(
      {
        channelId: CHANNEL_ID,
        // (required)
        channelName: 'ZEBEDEE Notification Channel',
        // (required)
        channelDescription: 'A channel to categorise notifications',
        // (optional) default: undefined.
        playSound: true,
        // (optional) default: true
        soundName: 'default',
        // (optional) See `soundName` parameter of `localNotification` function
        vibrate: true, // (optional) default: true. Creates the default vibration pattern if true.
      },
      (created) => console.log(`createChannel returned '${created}'`) // (optional) callback returns whether the channel was created, false means it already existed.
    );

    // Request push notification permissions on Android
    const requestNotificationPermission = async () => {
      if (Platform.OS === PLATFORM_ANDROID && parseInt(getSystemVersion()) > 7) {
        try {
          const granted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);

          if (granted) {
            console.log('Notification permission granted.');
          } else {
            const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS, {
              ...REQUEST_NOTIFICATIONS_DATA,
            });

            if (result === PUSH_NOTIFICATIONS_STATUS.DENIED || result === PUSH_NOTIFICATIONS_STATUS.NEVER_ASK_AGAIN) {
              onRequested?.();
              console.log('Notification permission denied.');
              AsyncStorage.setItem(PUSH_NOTIFICATIONS_KEY, 'false');
            }

            if (result === PUSH_NOTIFICATIONS_STATUS.GRANTED) {
              onRequested?.();
              console.log('Notification permission granted.');
              AsyncStorage.setItem(PUSH_NOTIFICATIONS_KEY, 'true');
            }
          }
        } catch (error) {
          console.log('Error occurred while requesting notification permission:', error);
        }
      }

      if (Platform.OS === PLATFORM_IOS) {
        PushNotificationIOS.checkPermissions(async (permissions) => {
          if (!permissions.alert && !permissions.badge && !permissions.sound) {
            const res = await firebase.messaging().requestPermission();

            if (res) {
              onRequested?.();
              console.log('Notification permission granted.');
              AsyncStorage.setItem(PUSH_NOTIFICATIONS_KEY, 'true');
            } else {
              onRequested?.();
              console.log('Notification permission denied.');
              AsyncStorage.setItem(PUSH_NOTIFICATIONS_KEY, 'false');
            }
          } else {
            console.log('Notification permission granted.');
          }
        });
      }
    };

    // Call the function to request permission
    requestNotificationPermission();
    PushNotification.configure({
      onRegister: () => {
        // console.log('[LocalNotificationService] onRegister:', token);
      },
      onNotification: (payload: Record<string, any>) => {
        // console.log('[LocalNotificationService] onNotification:', payload);
        if (!payload?.data) {
          return;
        }

        // payload.userInteraction = true;
        if (payload.foreground) {
          onOpenNotification(payload);
        }

        if (Platform.OS === PLATFORM_IOS) {
          // (required) Called when a remote is received or opened, or local notification is opened
          payload.finish(PushNotificationIOS.FetchResult.NoData);
        }
      },
      // IOS ONLY (optional): default: all - Permissions to register.
      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },
      // Should the initial notification be popped automatically
      // default: true
      popInitialNotification: true,

      /**
       * (optional) default: true
       * - Specified if permissions (ios) and token (android and ios) will requested or not,
       * - if not, you must call PushNotificationsHandler.requestPermissions() later
       * - if you are not using remote notification or do not have Firebase installed, use this:
       *     requestPermissions: Platform.OS === PLATFORM_IOS
       */
      requestPermissions: false,
    });
  };
  hasAskedForPermissions = async () => {
    if (Platform.OS === PLATFORM_IOS) {
      return new Promise((resolve) => {
        PushNotificationIOS.checkPermissions((permissions) => {
          const hasAsked = permissions.alert || permissions.badge || permissions.sound;
          resolve(hasAsked);
        });
      });
    }

    if (Platform.OS === PLATFORM_ANDROID) {
      const status = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
      return status;
    }

    return false;
  };
  unregister = () => {
    PushNotification.unregister();
  };
  showNotification = ({
    title,
    body,
    message,
    data = {},
    channelId = CHANNEL_ID,
    options = {},
  }: {
    title: string;
    body?: string;
    message?: string;
    data?: Record<string, any>;
    channelId?: string;
    options?: {
      playSound?: boolean;
      soundName?: string;
      vibrate?: boolean;
      vibration?: number;
      priority?: string;
      importance?: string;
      alertAction?: string;
      category?: string;
    };
  }) => {
    const id = `${(this.lastId += 1)}`;
    const notificationOpts = {
      id,
      title,
      message: message || body || '',
      data,
      options,
    };
    PushNotification.localNotification({
      /* Android Only Properties */
      ...this.buildAndroidNotification(notificationOpts),

      /* iOS and Android properties */
      ...this.buildIOSNotification(notificationOpts),

      /* iOS and Android properties */
      title: title || '',
      channelId,
      message: message || body || '',
      playSound: options.playSound || false,
      soundName: options.soundName || 'default',
      userInteraction: false, // BOOLEAN: If the notification was opened by the user from the notification area or not
    });
  };
  buildAndroidNotification = ({
    id,
    title,
    message,
    data = {},
    options = {},
  }: {
    id: string;
    title: string;
    message?: string;
    data?: Record<string, any>;
    options?: {
      largeIcon?: string;
      smallIcon?: string;
      vibrate?: boolean;
      vibration?: number;
      priority?: string;
      importance?: string;
    };
  }) => {
    return {
      id,
      autoCancel: true,
      largeIcon: options.largeIcon || 'ic_launcher',
      smallIcon: options.smallIcon || 'ic_notification',
      bigText: message || '',
      subText: title || '',
      vibrate: options.vibrate || true,
      vibration: options.vibration || 300,
      priority: options.priority || 'high',
      importance: options.importance || 'high',
      // (optional) set notification importance, default: high,
      data,
    };
  };
  buildIOSNotification = ({
    id,
    data = {},
    options = {},
  }: {
    id: string;
    data?: Record<string, any>;
    options?: {
      alertAction?: string;
      category?: string;
    };
  }) => {
    return {
      alertAction: options.alertAction || 'view',
      category: options.category || '',
      userInfo: {
        id,
        item: data,
      },
    };
  };
  cancelAllLocalNotifications = () => {
    if (Platform.OS === PLATFORM_IOS) {
      PushNotificationIOS.removeAllDeliveredNotifications();
    } else {
      PushNotification.cancelAllLocalNotifications?.();
    }
  };
  removeDeliveredNotificationByID = (notificationId: string | number) => {
    // console.log(
    //   '[LocalNotificationService] removeDeliveredNotificationByID: ',
    //   notificationId,
    // );
    PushNotification.cancelLocalNotification({
      id: `${notificationId}`,
    });
  };
}

export const localNotificationService = new LocalNotificationService();
