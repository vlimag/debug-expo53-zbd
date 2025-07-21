import { firebase } from "@react-native-firebase/messaging";
import { Platform } from "react-native";
import appsFlyer, { InitSDKOptions } from "react-native-appsflyer";
import {
  getTrackingStatus,
  requestTrackingPermission,
} from "react-native-tracking-transparency";

// Actions
import {
  setIsFirstLaunch,
  setUserPropsAnalytics,
} from "../actions/app-setting";
import { setDeeplinkAction } from "../actions/deeplinking";

// Constants
import { CONFIG_ENV, isProdApp } from "../config/env";
import {
  APPSFLYER_IOS_APP_ID,
  APPSFLYER_IOS_DEBUG_APP_ID,
} from "../constants/appsflyer";
import { REWARDS_SDK_LINK } from "../constants/deeplinking";
import { isAndroid, isIOS } from "../constants/is-platform";
import { PUSH_NOTIFICATIONS_STATUS } from "../constants/notification";
import { PLATFORM_IOS } from "../constants/platform";

// Services
import { newRelicLog, NewRelicLogLevel } from "./new-relic";

// Utils
import { getVisitorData } from "../utils/get-visitor-data";
import { handleSdkLink } from "../utils/rewards-sdk";

const setCustomerId = async () => {
  if (!isProdApp) return;
  const { visitorId } = await getVisitorData();
  appsFlyer.setCustomerUserId(visitorId, (result) =>
    console.log("Succesfully updated AppsFlyer Id", result)
  );
};

export const getAppsFlyerUIDPromise = () => {
  return new Promise((resolve, reject) => {
    !isProdApp && resolve("debug_appsflyer_id");
    appsFlyer.getAppsFlyerUID((err, appsFlyerUID) => {
      if (err) {
        reject(err);
      } else {
        resolve(appsFlyerUID);
      }
    });
  });
};

export const getAppsFlyerProps = async () => {
  if (appsFlyer && isProdApp) {
    const appsFlyerUID = await getAppsFlyerUIDPromise();
    return {
      appsflyer_sdk_uuid: appsFlyerUID,
    };
  }

  return {};
};
const MAX_TRIES = 5;

// extra information: https://github.com/AppsFlyerSDK/appsflyer-react-native-plugin/issues/149
const callUpdateServerUninstallToken = async (
  deniedIosTracking?: boolean,
  retries = 0
) => {
  try {
    if (retries >= MAX_TRIES) return;
    retries += 1;
    let token: string | null = null;
    if (isAndroid) token = await firebase.messaging().getToken();
    if (isIOS && !deniedIosTracking) {
      // Register for remote messages first
      await firebase.messaging().registerDeviceForRemoteMessages();
      token = await firebase.messaging().getAPNSToken();
    }
    if (token) appsFlyer.updateServerUninstallToken(token);
    else if (!deniedIosTracking)
      setTimeout(
        () => callUpdateServerUninstallToken(deniedIosTracking, retries),
        2000
      );
  } catch (err) {
    console.error(err);
    setTimeout(
      () => callUpdateServerUninstallToken(deniedIosTracking, retries),
      2000
    );
  }
};

export const appsFlyerOnInit = async () => {
  try {
    if (!isProdApp) return;
    const trackingStatus = await getTrackingStatus();
    const deniedIosTracking =
      Platform.OS === PLATFORM_IOS &&
      trackingStatus === PUSH_NOTIFICATIONS_STATUS.DENIED;
    callUpdateServerUninstallToken(deniedIosTracking);
    if (deniedIosTracking) return;
    await setCustomerId();
  } catch (err) {
    console.log("Failed to update appsflyer on sign up");
  }
};

class AppsflyerManager {
  initialised: boolean;
  constructor() {
    this.initialised = false;
  }

  async init(store, forceInit: boolean = false) {
    try {
      if ((this.initialised && !forceInit) || !isProdApp) return;
      this.initialised = true;
      // Request is for IOS Only
      await requestTrackingPermission();
      await setCustomerId();
      const appsFlyerAppId = __DEV__
        ? APPSFLYER_IOS_DEBUG_APP_ID
        : APPSFLYER_IOS_APP_ID;
      const onInstallConversionDataCanceller =
        appsFlyer.onInstallConversionData((res) => {
          const isFirstLaunch = res.data.is_first_launch;
          store.dispatch(setIsFirstLaunch(!!isFirstLaunch));

          if (isFirstLaunch) {
            store.dispatch(
              setUserPropsAnalytics({
                af_install_status: res.data.af_status,
                af_install_message: res.data.af_message,
                af_install_time: res.data.install_time,
                af_install_media_source: res.data.media_source,
                af_install_campaign: res.data.campaign,
                af_install_adset: res.data.adset,
                af_install_adset_id: res.data.adset_id,
                af_install_site_id: res.data.site_id,
                af_install_http_referrer: res.data.http_referrer,
                af_install_campaign_id: res.data.campaign_id,
                af_install_adgroup_id: res.data.adgroup_id,
              })
            );
          }

          if (!isFirstLaunch)
            store.dispatch(
              setUserPropsAnalytics({
                af_latest_status: res.data.af_status,
                af_latest_message: res.data.af_message,
                af_latest_time: res.data.install_time,
                af_latest_media_source: res.data.media_source,
                af_latest_campaign: res.data.campaign,
                af_latest_adset: res.data.adset,
                af_latest_adset_id: res.data.adset_id,
                af_latest_site_id: res.data.site_id,
                af_latest_http_referrer: res.data.http_referrer,
                af_latest_campaign_id: res.data.campaign_id,
                af_latest_adgroup_id: res.data.adgroup_id,
                af_latest_retargeting_conversion_type:
                  res.data.retargeting_conversion_type,
              })
            );
        });
      const options: InitSDKOptions = {
        devKey: CONFIG_ENV.APPSFLYER_DEV_KEY,
        isDebug: true,
        // @ts-ignore
        onInstallConversionDataListener: onInstallConversionDataCanceller,
        onDeepLinkListener: true,
        appId: appsFlyerAppId,
        timeToWaitForATTUserAuthorization: 10,
        manualStart: true,
      };
      appsFlyer.initSdk(
        options,
        () => {
          if (!options.manualStart) {
            console.log("AppsFlyer SDK started!");
          } else {
            console.log("AppsFlyer SDK init, didn't send launch yet");
          }

          appsFlyerOnInit();
        },
        (err) => {
          newRelicLog({
            message: "Failed to init AppsFlyer",
            eventName: "app_appsflyer_init_error",
            level: NewRelicLogLevel.Error,
            error: err,
          });
          this.initialised = false;
        }
      );
      appsFlyer.onDeepLink(async (deeplink) => {
        if (
          !deeplink.data?.deep_link_value ||
          deeplink?.deepLinkStatus === "NOT_FOUND"
        )
          return;
        newRelicLog({
          message: "SDK DeepLink",
          eventName: "app_appsflyer_deeplink",
          ...(deeplink?.data || {}),
          location: "appsflyer_service",
        });
        if (deeplink.data?.deep_link_value === REWARDS_SDK_LINK)
          return handleSdkLink({
            rewardsUserId: deeplink.data.deep_link_sub1,
            appId: deeplink.data.deep_link_sub2,
          });
        store.dispatch(
          setDeeplinkAction({ link: deeplink.data.deep_link_value })
        );
      });

      // Add the push notification key
      appsFlyer.addPushNotificationDeepLinkPath(
        ["af_push_link"],
        (res) => {
          appsFlyer.startSdk();
          console.log(
            "Appsflyer - Successfully added push notiication id",
            res
          );
        },
        (error) =>
          console.warn("Appsflyer - Error adding push notiication id", error)
      );
    } catch (err) {
      this.initialised = false;
      console.warn("Failed to initiate AppsFlyer", err);
      store.dispatch(setIsFirstLaunch(false));
    }
  }
}

export const appsflyerManager = new AppsflyerManager();
