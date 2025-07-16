/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import {
  SET_DEVICE_FCM_TOKEN,
  SET_IS_IMMEDIATE_NAV_ACTION,
  SET_IS_TEMP_TERM_VISIBLE,
  SET_PAY_REQUEST_ACTION,
  SET_IS_FIRST_LAUNCH,
  SET_USER_PROPS_ANALYTICS,
  SET_APPLOVIN_COUNTRY,
  SET_IS_FROM_ONBOARDING,
  IS_CHECKING_ONBOARDING,
  SET_APPSFLYER_ID,
} from '../constants/actions';
import { getTempTermVisible } from '../services/api';
import type { Action, ThunkAction } from '../types/redux';

export const setDeviceFCMToken: (arg0: string) => Action = (fcmToken) => ({
  type: SET_DEVICE_FCM_TOKEN,
  payload: {
    fcmToken,
  },
});

export const setAppsflyerId = (appsflyerId: string) => ({
  type: SET_APPSFLYER_ID,
  payload: {
    appsflyerId,
  },
});

export const setPayRequestAction: (arg0: boolean) => Action = (payRequestAction) => ({
  type: SET_PAY_REQUEST_ACTION,
  payload: {
    payRequestAction,
  },
});

export const setIsFirstLaunch: (arg0: boolean) => Action = (isFirstLaunch) => ({
  type: SET_IS_FIRST_LAUNCH,
  payload: {
    isFirstLaunch,
  },
});

export const setIsImmediateNavAction = (isImmediate: boolean): Action => ({
  type: SET_IS_IMMEDIATE_NAV_ACTION,
  payload: {
    isImmediate,
  },
});

export const setIsTempTermVisible = (isVisible: boolean): Action => ({
  type: SET_IS_TEMP_TERM_VISIBLE,
  payload: {
    isVisible,
  },
});

export const setUserPropsAnalytics = (props: Record<string, any>): Action => ({
  type: SET_USER_PROPS_ANALYTICS,
  payload: props,
});

export const setAppLovinCountry = (country: string): Action => ({
  type: SET_APPLOVIN_COUNTRY,
  payload: {
    country,
  },
});

export const setIsFromOnboarding = (isFromOnboarding: boolean): Action => ({
  type: SET_IS_FROM_ONBOARDING,
  payload: {
    isFromOnboarding,
  },
});

export const setIsCheckingOnboarding = (isChecking: boolean): Action => ({
  type: IS_CHECKING_ONBOARDING,
  payload: {
    isChecking,
  },
});

export const checkIsTempTermVisible = (): ThunkAction => async (dispatch) => {
  try {
    const result = await getTempTermVisible();
    const { data } = result;
    dispatch(setIsTempTermVisible(data.isVisible));
    return result;
  } catch (error) {
    console.log(error.message);
  }
};
