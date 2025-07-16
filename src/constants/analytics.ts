export const AUTH_ATTEMPT_EVENT = 'app_auth_attempt';
// Events
export const ANALYTICS_EVENTS = {
  PROVIDER: {
    ADJOE: 'Adjoe',
    BITLABS: 'Bitlabs',
    TAP: 'TapResearch',
    ADGATE: 'Adgate',
    POLL: 'Poll',
    SURVEYS: 'Surveys',
    VIDEOS: 'Videos',
    RECEIPTS: 'Receipts',
    FWB: 'FWB',
  },
  LOCATION: {
    HOME_TAB: 'Home Tab',
    SIDE_MENU: 'Side Menu',
    TOP_UP: 'Top Up',
    ONBOARDING: 'Onboarding',
    IOS_DISCOVER_BTC: 'IOS Discover Bitcoin',
    DAILY_QUEST: 'Daily Quest', // not updated to poll instead of quest as requested by Ian
    BITLABS_CONTEST: 'Bitlabs Contest Page',
    FEATURED: '1',
    SURVEYS_CARD: "Survey's card",
  },
  TYPE: {
    OPEN_OFFERWALL: 'Open Offerwall',
    NATIVE_SURVEY: 'Native Survey',
    NATIVE_OFFER: 'Native Offer',
  },
};

export const ONBOARDING_STEPS = {
  CONFIRM_EMAIL: 'confirm_email',
  FULL_NAME: 'full_name',
  DATE_BIRTH: 'date_of_birth',
  LOCATION: 'location',
  SURVEY: 'survey',
  SATS_EXPLAINER: 'sats_explainer',
  REFERRAL_CODE: 'referral_code',
};

// Reporting To Sentry
export const reportedCodes = [400];
// TODO: to define Routes to be reported
// eg: export const reportedRoutes = [CONFIG_ENV.USER_LINKED_ACCOUNTS];

export const reportedRoutes = [];

export enum EventProviders {
  MixPanel = 'MIX_PANEL',
  AppsFlyer = 'APPS_FLYER',
  Firebase = 'FIREBASE',
  Intercom = 'INTERCOM',
  NewRelic = 'NEW_RELIC',
  Facebook = 'FACEBOOK',
}

// Tracking Auth Event props
// What happens after a error is catch
export const AUTH_ERR_CLIENT_ACTION = {
  CLIENT_ROUTE: 'client_route',
  PLATFORM_ERROR_TOAST: 'platform_message_error_toast',
  CUSTOM_ERROR_TOAST: 'custom_error_toast',
};

// What are the route values when the action is a redirect
export const AUTH_ERR_CLIENT_ROUTE = {
  ACCOUNT_SUSPENDED: 'account_suspended_route',
  WRONG_PROVIDER: 'wrong_provider_route',
  OAUTH_ISSUE: 'oauth_issue_route',
};

export const NO_PLARFORM_MSG = 'No error message from platform.';

export const CLEANED_EVENTS = ['app_conversion_v3'];

export const BUY_BITCOIN_LOCATION = 'Buy Bitcoin';
export const CASH_OUT_LOCATION = 'Cash Out';

export const SUCCESS_ADS_CONFIG_CACHE_KEY = 'success_ads_cache_key';

// Features
export enum FeaturesEnum {
  ZbdOffers = 'zbd-offers',
  Earn = 'earn',
}

export enum LogoutReasons {
  ClickedSignOut = 'clicked_sign_out',
  WrongSignupEmail = 'clicked_sign_out_onboarding',
  UnsupportedRegion = 'unsupported_region',
  JwtExpired = 'jwt_expired',
  OutdatedApp = 'outdated_app',
}
