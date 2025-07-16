export type AppSettingRootType = {
  fcmToken?: string | null | undefined;
  uniqueDeviceId?: string | null | undefined;
  isImmediateNavAction: boolean;
  isTempTermsVisible: boolean;
  error: Record<string, any> | null;
  appLovinCountry?: string;
  hasRenderedScreen: boolean;
  isConnected?: boolean;
  payRequestAction: boolean;
  userPropAnalytics: Record<string, any>;
  isFirstLaunch: boolean;
  isFetchingAppsFlyerStatus: boolean;
  isIntercomInitiated: boolean;
  isFromOnboarding: boolean;
  isCheckingOnboarding: boolean;
  appsflyerId: string | null;
};
