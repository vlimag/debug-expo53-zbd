import * as Font from 'expo-font';
import { Platform } from 'react-native';
import * as Updates from 'expo-updates';
import SInfo from 'react-native-sensitive-info';
import { useEffect, useState } from 'react';

// Actions
import { clearAuthStatus } from '../actions/oauth';
import { fetchBTCUSD } from '../actions/fiat-price';
import { setDeviceFCMToken } from '../actions/app-setting';

// Services
import { notificationActionHandler } from '../services/notifications/notification-action-handler';
import { notificationOpenPageHandler } from '../services/notifications/notification-page-handler';
import { handleFirebaseInitialLink, handleFirebaseOnLink } from '../services/deeplink';
import { initializeUnleash } from '../services/unleash';
import { fcmService, localNotificationService } from '../services/notifications';
import * as Mixpanel from '../analytics/mixpanel/service';
import { appsflyerManager } from '../services/appsflyer';
import { initAppLovin } from '../services/applovin';
import { newRelicLog } from '../services/new-relic';

// Utils
import { withErrorLogging } from '../utils/crash-handlers';
import { initEventsTracking } from '../analytics/mixpanel';

// Hooks
import { useFingerprint } from './useFingerprint';

// Store
import { store } from '../store';

// Constants
import { APP_LAUNCHED, FIRST_LAUNCH } from '../constants/secure-store';
import { PLATFORM_ANDROID } from '../constants/platform';
import { version } from '../../package.json';
// import { UNLEASH_CONTEXT_PLATFORM, UNLEASH_CONTEXT_APP_VERSION } from '../constants/unleash';

// Assets
import whyteBold from '../assets/fonts/ABCWhyte-Bold.otf';
import whyteSuper from '../assets/fonts/ABCWhyte-Super.otf';
import whyteRegular from '../assets/fonts/ABCWhyte-Regular.otf';

// Types
import { TokenHandled } from '../types/token-handled';

const UPDATE_STAGES = {
  FETCH_UPDATE: 0,
  FETCH_UPDATE_2: 1,
};
const CHECK_UPDATE_DELAY = 100;
const customFonts = {
  'ABCWhyte-Bold': whyteBold,
  'ABCWhyte-Super': whyteSuper,
  'ABCWhyte-Regular': whyteRegular,
};

export const useAppInitialization = (options: { isUpdating: boolean; tokenHandled: TokenHandled }) => {
  const { isLoadingFingerprint, isErrorFingerprint } = useFingerprint();
  const [hasInitialized, setHasInitialized] = useState<boolean>(false);

  const handleRegister: (fcmToken: string) => void = (fcmToken) => {
    store.dispatch(setDeviceFCMToken(fcmToken));
  };

  const handleNotification: (payload: Record<string, any>) => Promise<void> = async (payload = {}) => {
    const { data, notification } = payload;
    const options = {
      soundName: 'default',
      playSound: true,
    };
    // Foreground Only
    await localNotificationService.showNotification({
      title: notification?.title || '',
      body: notification?.body || '',
      data,
      options,
    });
  };

  // FCM open notification
  const handleOpenNotification: (payload: Record<string, any>) => void = (payload = {}) => {
    const { notification, data } = payload;
    if (notification) console.log(`Open Notification: ${notification.title}`);
    if (data && data.action) notificationActionHandler(data);
    if (data && (data.open_page || data.open_tab)) notificationOpenPageHandler(data);
  };

  useEffect(() => {
    withErrorLogging(async () => {
      // we track fingerprint related actions via mixpanel, so this can't be placed within the condition below
      if (!options.isUpdating && !isLoadingFingerprint && !hasInitialized) {
        initEventsTracking();
        setHasInitialized(true);
        setTimeout(async () => {
          appsflyerManager.init(store);
          store.dispatch(clearAuthStatus());
          await fcmService.registerAppWithFCM();
          await fcmService.register({
            onRegister: handleRegister,
            onNotification: handleNotification,
            onOpenNotification: handleOpenNotification,
          });
          store.dispatch(fetchBTCUSD());
          initAppLovin();
          const firstLaunch = await SInfo.getItem(FIRST_LAUNCH, {});
          !firstLaunch && (await SInfo.setItem(FIRST_LAUNCH, APP_LAUNCHED, {}));
          await handleFirebaseInitialLink(firstLaunch);
          await handleFirebaseOnLink();
          Mixpanel.registerSuperProp('js_version', version);
        }, 500);
      }
    }, 'AppInitializationEffect')();
  }, [options.isUpdating, isLoadingFingerprint, hasInitialized]);

  return {
    isLoadingFingerprint,
    isErrorFingerprint,
  };
};

export const useAsyncSetup = ({
  setRequiredLoaders,
  enabled,
}: {
  setRequiredLoaders: (value: boolean) => void;
  enabled: boolean;
}) => {
  useEffect(() => {
    if (!enabled) return;
    withErrorLogging(async () => {
      const asyncSetup = async () => {
        try {
          await Font.loadAsync(customFonts);
          setRequiredLoaders(true);
        } catch (err) {
          newRelicLog({ eventName: 'app_font_load_failed', message: 'Error on async setup:', error: err });
        }
      };

      setTimeout(asyncSetup, 250); // Slight delay to defer non-essential setup
      await initializeUnleash();
    }, 'AsyncSetupEffect')();
  }, [enabled]);
};

export const useUpdateCheck = ({
  setIsUpdating,
  enabled,
}: {
  setIsUpdating: (value: boolean) => void;
  enabled: boolean;
}) => {
  useEffect(() => {
    if (!enabled) return;
    const fetchUpdates = async (stage) => {
      try {
        if (stage === UPDATE_STAGES.FETCH_UPDATE || stage === UPDATE_STAGES.FETCH_UPDATE_2) {
          await Updates.fetchUpdateAsync();
          setTimeout(async () => {
            await Updates.reloadAsync();
          }, CHECK_UPDATE_DELAY);
        }
      } catch (err) {
        if (stage === UPDATE_STAGES.FETCH_UPDATE) {
          setTimeout(() => fetchUpdates(UPDATE_STAGES.FETCH_UPDATE_2), CHECK_UPDATE_DELAY);
        } else {
          setIsUpdating(false);
        }
      }
    };

    const checkForUpdates = async () => {
      try {
        const update = await Updates.checkForUpdateAsync();

        if (update.isAvailable) {
          setTimeout(() => fetchUpdates(UPDATE_STAGES.FETCH_UPDATE), CHECK_UPDATE_DELAY);
        } else {
          setIsUpdating(false);
        }
      } catch (err) {
        setIsUpdating(false);
      }
    };

    // Timeout required for first launch in android only
    if (!__DEV__) setTimeout(() => checkForUpdates(), Platform.OS === PLATFORM_ANDROID ? 1000 : 0);
  }, [enabled]);
};
