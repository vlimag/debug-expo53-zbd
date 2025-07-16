/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import type { AppSettingRootType } from '../types/app/app-setting';
import type { Action } from '../types/redux';
import {
  LOGOUT,
  SET_DEVICE_FCM_TOKEN,
  SET_IS_IMMEDIATE_NAV_ACTION,
  SET_PAY_REQUEST_ACTION,
  SET_IS_FIRST_LAUNCH,
  SET_USER_PROPS_ANALYTICS,
  SET_INTERCOM_INITIATED,
  SET_IS_FROM_ONBOARDING,
  IS_CHECKING_ONBOARDING,
  SET_APPSFLYER_ID,
} from '../constants/actions';

export const initialState: AppSettingRootType = {
  payRequestAction: false,
  fcmToken: null,
  userPropAnalytics: {},
  uniqueDeviceId: null,
  isImmediateNavAction: false,
  // this is to detect if it's a swipeback gesture
  isTempTermsVisible: false,
  isFirstLaunch: false,
  isFetchingAppsFlyerStatus: true,
  isIntercomInitiated: false,
  isFromOnboarding: null,
  isCheckingOnboarding: false,
  error: {},
  hasRenderedScreen: false,
  appsflyerId: null,
};

/**
 * Be cautious of what you are storing here, this reducer is being persisted.
 * Avoid storing sensitive data here.
 */
export const appSettingReducer = (state: AppSettingRootType = initialState, action: Action): AppSettingRootType => {
  switch (action.type) {
    case SET_DEVICE_FCM_TOKEN:
      return { ...state, fcmToken: action.payload.fcmToken };

    case SET_IS_IMMEDIATE_NAV_ACTION:
      return { ...state, isImmediateNavAction: action.payload.isImmediate };

    case SET_PAY_REQUEST_ACTION:
      return { ...state, payRequestAction: action.payload.payRequestAction };

    case SET_IS_FIRST_LAUNCH:
      return { ...state, isFirstLaunch: action.payload.isFirstLaunch, isFetchingAppsFlyerStatus: false };

    case SET_IS_FROM_ONBOARDING:
      return { ...state, isFromOnboarding: action.payload.isFromOnboarding };

    case IS_CHECKING_ONBOARDING:
      return { ...state, isCheckingOnboarding: action.payload.isChecking };

    case SET_USER_PROPS_ANALYTICS:
      return { ...state, userPropAnalytics: { ...state.userPropAnalytics, ...action.payload } };

    case SET_INTERCOM_INITIATED:
      return { ...state, isIntercomInitiated: true };

    case SET_APPSFLYER_ID: {
      return { ...state, appsflyerId: action.payload.appsflyerId };
    }
    case LOGOUT: {
      const { appsflyerId } = state;
      const newState = { ...initialState, appsflyerId };
      return newState;
    }

    default:
      return state;
  }
};
