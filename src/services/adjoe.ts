import { getBundleId } from 'react-native-device-info';
import LogRocket from '@logrocket/react-native';
import { Platform } from 'react-native';

// Constants
import { CONFIG_ENV } from '../config/env';
import { EventProviders } from '../constants/analytics';
import { isAndroid, isIOS } from '../constants/is-platform';
import { version } from '../../package.json';

// Utils
import { getVisitorData } from '../utils/get-visitor-data';
import { getDeviceLanguage } from '../utils/get-device-language';
import { withErrorLogging } from '../utils/crash-handlers';

// Selectors
import { selectAppSetting } from '../selectors/appSetting';

// Store
import { store } from '../store';

// Analytics
import { trackFailInitPlaytime, trackLaunchPlaytime } from '../analytics/mixpanel/events';

// Adjoe Playtime has separate SDKs for Android and iOS, although will soon transition to a single SDK
let PlaytimeAndroid;
let PlaytimeIOS;
// Temporary
// let userId;

// eslint-disable-next-line
if (isAndroid) PlaytimeAndroid = require('react-native-adjoe-sdk').default;
if (isIOS && !__DEV__) PlaytimeIOS = require('react-native-adjoe-sdk-ios').default;

export const setAdjoeUAParams = async (params = {}) => {
  if (!PlaytimeAndroid) return;

  try {
    PlaytimeAndroid.setUAParams(params);
  } catch (err) {
    console.log('Could not set Adjoe Params', err);
  }
};

const resolveGender = ({ gender }: { gender?: string }) => (gender === 'other' ? 'unknown' : gender);

const resolveSubIds = async () => {
  const { visitorId } = await getVisitorData();
  const { appsflyerId } = selectAppSetting(store.getState());
  const deviceLanguage = getDeviceLanguage() ?? undefined;
  return {
    subId1: version,
    subId2: appsflyerId,
    subId3: visitorId,
    subId4: deviceLanguage,
  };
};

export const initiateAdjoe = withErrorLogging(
  async ({
    userData,
    onSuccessCallback,
    initPlayTimeLocation = 'unknown',
  }: {
    userData: { id: string; name: string; birthday: string; gender: string };
    onSuccessCallback?: () => void;
    initPlayTimeLocation?: string;
  }) => {
    if (!PlaytimeAndroid && isAndroid) return;
    if (!PlaytimeIOS && isIOS) return;

    // Temporary
    // userId = userData.id;
    //

    const { userPropAnalytics } = selectAppSetting(store.getState());

    try {
      const playtimeUserProfile: {
        birthday: string;
        gender?: string;
      } = {
        birthday: userData.birthday,
      };
      if (userData.gender) playtimeUserProfile.gender = resolveGender({ gender: userData.gender });

      if (isAndroid) {
        try {
          await PlaytimeAndroid.init(CONFIG_ENV.ADJOE_SDK_ANDROID_HASH, {
            userId: userData.id,
            name: userData.name,
            applicationProcessName: getBundleId(),
            playtimeParams: {
              uaNetwork: (userPropAnalytics || {}).af_install_media_source || 'Organic',
              uaChannel: (userPropAnalytics || {}).af_install_campaign,
              placement: 'android_init',
            },
            playtimeExtension: await resolveSubIds(),
            playtimeUserProfile,
          });
          console.log('Initialized adjoe SDK');
          onSuccessCallback?.();
        } catch (err) {
          const errorMessage =
            err && typeof err === 'object' && 'message' in err ? (err as Error).message : String(err);
          trackFailInitPlaytime({
            playTimeLocation: initPlayTimeLocation,
            errorMessage,
            os: Platform.OS,
          });
          LogRocket.captureException(err, {
            tags: {
              playTimeLocation: initPlayTimeLocation,
            },
            extra: {
              userId: userData.id,
            },
          });
          console.log('Could not initilize adjoe SDK (0)', err);
        }
      }

      if (isIOS) {
        try {
          await PlaytimeIOS.initialize({
            sdkHash: CONFIG_ENV.ADJOE_SDK_IOS_HASH,
            userId: userData.id,
            uaNetwork: (userPropAnalytics || {}).af_install_media_source || 'Organic',
            uaChannel: (userPropAnalytics || {}).af_install_campaign,
            placement: 'ios_init',
          });
          onSuccessCallback?.();
        } catch (err) {
          console.log('Error initializing adjoe SDK (iOS)', err);
          const errorMessage =
            err && typeof err === 'object' && 'message' in err ? (err as Error).message : String(err);
          trackFailInitPlaytime({
            playTimeLocation: initPlayTimeLocation,
            errorMessage,
            os: Platform.OS,
          });
          LogRocket.captureException(err, {
            tags: {
              playTimeLocation: initPlayTimeLocation,
            },
            extra: {
              userId: userData.id,
            },
          });
          console.error('Could not initialize adjoe SDK (iOS)', err);
        }
      }
    } catch (err) {
      LogRocket.captureException(err, {
        tags: {
          playTimeLocation: initPlayTimeLocation,
        },
        extra: {
          userId: userData.id,
        },
      });
      console.log('Could not initilize adjoe SDK (1)', err);
    }
  },
  'initiateAdjoe'
);

export const launchAdjoePlaytime = withErrorLogging(
  async ({
    callbackSuccess,
    callbackFailure,
    location = 'Deeplink',
    isGaming = true,
  }: {
    callbackSuccess?: () => void;
    callbackFailure?: () => void;
    location: string;
    isGaming?: boolean;
  }) => {
    if (isIOS && PlaytimeIOS) {
      const { userPropAnalytics } = selectAppSetting(store.getState());
      const obj: {
        uaNetwork: string;
        uaChannel: string;
        placement: string;
      } = {
        uaNetwork: (userPropAnalytics || {}).af_install_media_source || 'Organic',
        uaChannel: (userPropAnalytics || {}).af_install_campaign,
        placement: isGaming ? 'gaming' : 'nongaming',
        ...(await resolveSubIds()),
      };
      const analyticsObj: {
        playTimeIosUrl?: string;
        playTimeLocation?: string;
        playTimeResult?: boolean;
        analyticsTargets?: string[];
        os: string;
        destination: string;
      } = {
        playTimeLocation: location,
        analyticsTargets: [EventProviders.AppsFlyer, EventProviders.Firebase],
        os: Platform.OS,
        destination: 'sdk',
      };
      try {
        analyticsObj.playTimeResult = true;
        await PlaytimeIOS.showCatalog?.(obj);

        // Temporary - - - - - - - -
        // const { visitorId } = await getVisitorData();
        // const { appsflyerId } = selectAppSetting(store.getState());
        // const deviceLanguage = getDeviceLanguage() ?? undefined;
        // const oldObj = {
        //   pub_sub_id_1: version,
        //   pub_sub_id_2: appsflyerId,
        //   pub_sub_id_3: visitorId,
        //   pub_sub_id_4: deviceLanguage,
        //   uaNetwork: (userPropAnalytics || {}).af_install_media_source || 'Organic',
        //   uaChannel: (userPropAnalytics || {}).af_install_campaign,
        //   placement: isGaming ? 'gaming' : 'nongaming',
        //   user_id: userId,
        // };

        // const params = new URLSearchParams(oldObj).toString();
        // const ADJOE_IOS_BASE_URL = 'https://zbd.playtimeweb.com/play/?';
        // const url = `${ADJOE_IOS_BASE_URL}${params}`;
        // await Linking.openURL(url);
        // - - - - - - - - - - - - - - - - - -

        callbackSuccess?.();
      } catch (err) {
        analyticsObj.playTimeResult = false;
        console.log('Error showing Adjoe offerwall IOS: ', err);
        callbackFailure?.();
      }
      trackLaunchPlaytime(analyticsObj);
    }
    if (isAndroid && PlaytimeAndroid) {
      const analyticsObj: {
        playTimeLocation: string;
        playTimeResult: boolean;
        analyticsTargets: string[];
        os: string;
        destination: string;
      } = {
        playTimeLocation: location,
        playTimeResult: true,
        analyticsTargets: [EventProviders.AppsFlyer, EventProviders.Firebase],
        os: Platform.OS,
        destination: 'web',
      };
      try {
        const playtimeParams = {
          placement: isGaming ? 'gaming' : 'nongaming',
        };
        await PlaytimeAndroid.showCatalog?.(playtimeParams);
        callbackSuccess?.();
      } catch (err) {
        analyticsObj.playTimeResult = false;
        console.log('Error showing Adjoe offerwall: ', err);
        callbackFailure?.();
      }
      trackLaunchPlaytime(analyticsObj);
    }
  },
  'launchAdjoePlaytime'
);
