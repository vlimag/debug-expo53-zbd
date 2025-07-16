import messaging from '@react-native-firebase/messaging';
import { Platform } from 'react-native';
import { PLATFORM_IOS } from '../../constants/platform';
import { localSetFCMToken } from '../../utils/token';

class FCMService {
  register = ({ onRegister, onNotification, onOpenNotification }) => {
    this.checkPermission({
      onRegister,
    });
    this.createNotificationListeners({
      onRegister,
      onNotification,
      onOpenNotification,
    });
  };
  registerAppWithFCM = async () => {
    if (Platform.OS === PLATFORM_IOS) {
      await messaging().setAutoInitEnabled(true);
    }
  };
  checkPermission = ({ onRegister }) => {
    messaging()
      .hasPermission()
      .then((enabled) => {
        if (enabled) {
          // User has permissions
          this.getToken({
            onRegister,
          });
        } else {
          // User doesn't have permission
          this.requestPermission({
            onRegister,
          });
        }
      })
      .catch(() => {
        // console.log('[FCMService] Permission rejected ', error);
      });
  };
  getToken = ({ onRegister }) => {
    messaging()
      .getToken()
      .then((fcmToken) => {
        if (fcmToken) {
          // console.log('[FCMService] fcmToken:', fcmToken);
          if (onRegister) {
            onRegister(fcmToken);
          }

          localSetFCMToken(fcmToken);
        } else {
          // console.log('[FCMService] User does not have a device token');
        }
      })
      .catch(() => {
        // console.log('[FCMService] getToken rejected ', error);
      });
  };
  requestPermission = ({ onRegister }) => {
    messaging()
      .requestPermission()
      .then(() => {
        this.getToken({
          onRegister,
        });
      })
      .catch(() => {
        // console.log('[FCMService] Request Permission rejected ', error);
      });
  };
  deleteToken = () => {
    // console.log('[FCMService] deleteToken ');
    messaging()
      .deleteToken()
      .catch(() => {
        // console.log('[FCMService] Delete token error ', error);
      });
  };
  createNotificationListeners = ({ onRegister, onNotification, onOpenNotification }) => {
    // When the application is running, but in the background
    messaging().onNotificationOpenedApp((remoteMessage) => {
      console.log('[FCMService] - onNotificationOpenedApp', remoteMessage);
      // console.log(
      //   '[FCMService] onNotificationOpenedApp Notification caused app to open from background state:',
      //   remoteMessage,
      // );
      if (remoteMessage) {
        onOpenNotification &&
          onOpenNotification({
            data: remoteMessage.data,
            notification: remoteMessage.notification,
          }); // this.removeDeliveredNotification(notification.notificationId)
      }
    });
    // When the application is opened from a quit state.
    messaging()
      .getInitialNotification()
      .then((remoteMessage) => {
        console.log('[FCMService] - getInitialNotification', remoteMessage);
        // console.log(
        //   '[FCMService] getInitialNotification Notification caused app to open from quit state:',
        //   remoteMessage,
        // );
        if (remoteMessage) {
          onOpenNotification &&
            onOpenNotification({
              data: remoteMessage.data,
              notification: remoteMessage.notification,
            }); //  this.removeDeliveredNotification(notification.notificationId)
        }
      });
    // Foreground state messages
    this.messageListener = messaging().onMessage(async (remoteMessage) => {
      console.log('[FCMService] - messageListener', remoteMessage);
      // console.log('[FCMService] A new FCM message arrived!', remoteMessage);
      if (remoteMessage) {
        onNotification &&
          onNotification({
            data: remoteMessage.data,
            notification: remoteMessage.notification,
          });
      }
    });
    // Triggered when have new token
    messaging().onTokenRefresh((fcmToken) => {
      // console.log('[FCMService] New token refresh: ', fcmToken);
      onRegister && onRegister(fcmToken);
      localSetFCMToken(fcmToken);
    });
  };
  unRegister = () => {
    this.messageListener();
  };
  messageListener: () => void;
}

export const fcmService = new FCMService();
