/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import Intercom from '@intercom/intercom-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setUser } from '@sentry/react-native';
import LogRocket from '@logrocket/react-native';

// Utils
import { toast, TOAST_TYPES } from '../utils/toast';
import { getUniqueDeviceId } from '../utils/unique-id';
import * as Mixpanel from '../analytics/mixpanel/service';
import { localGetFCMToken, localClearToken } from '../utils/token';
import { removeLoggedInterconIdentified } from '../utils/analytics';
import { removeHaveSeenRewardsSdkMsg, removeRewardsSdkData } from '../utils/rewards-sdk';
import { removeEuTermsDeclined } from '../utils/compliance';
import { queryClient } from '../utils/react-query';

// Services
import { clearContextUserId } from '../services/unleash';
import { setJWTTokenStorage, unsetJWTTokenStorage } from '../services/api';
import { setOAuth2JWTTokenStorage, unsetOAuth2JWTTokenStorage } from '../services/oauth2-api';

// Actions
import { patchUserFCMToken } from './patch-fcm';
import { setIsFromOnboarding } from './app-setting';
import { setHasDeclinedEuTerms } from './compliance';

// Config / Constants
import { LOGOUT } from '../constants/actions';
import { INTERCOM_LOGIN } from '../constants/notification';

// Types
import type { Action, ThunkAction, Dispatch, GetState } from '../types/redux';

const logoutUser = ({ signOutReason }): Action => ({
  type: LOGOUT,
  payload: { signOutReason },
});

export const logout: (...args: Array<any>) => any =
  ({
    logoutMsg,
    toastType,
    hideToast,
    signOutReason = '',
  }: {
    logoutMsg?: string;
    toastType?: string;
    hideToast?: boolean;
    signOutReason?: string;
  }): ThunkAction =>
  async (dispatch: Dispatch, getState: GetState) => {
    const appState = await getState();
    const {
      appSetting: { fcmToken },
      account,
    } = appState;
    let fcmTokenVal = fcmToken;

    if (!fcmTokenVal) {
      fcmTokenVal = await localGetFCMToken();
    }

    // Setting FCM Token to inactive
    const uniqueDeviceId = await getUniqueDeviceId();
    dispatch(
      patchUserFCMToken({
        fcmToken: fcmTokenVal,
        uniqueDeviceId,
        isActive: false,
      })
    );
    // Logout from intercom
    AsyncStorage.removeItem(INTERCOM_LOGIN);
    removeLoggedInterconIdentified();
    Intercom.logout();
    // Logout User
    removeRewardsSdkData();
    removeHaveSeenRewardsSdkMsg();
    dispatch(logoutUser({ signOutReason }));
    setUser(null);
    // Clear LogRocket user
    LogRocket.identify(null);
    // Clear JWT Token
    await localClearToken();
    // clear userId in unleash context
    clearContextUserId();
    setOAuth2JWTTokenStorage('');
    unsetOAuth2JWTTokenStorage();
    Mixpanel.reset();
    setJWTTokenStorage('');
    unsetJWTTokenStorage();
    dispatch(setIsFromOnboarding(null));

    // EU Terms
    dispatch(setHasDeclinedEuTerms({ hasDeclined: false }));
    removeEuTermsDeclined();

    const toastNotifType = toastType || TOAST_TYPES.SUCCESS_NOTIFIER_TYPE;
    queryClient.clear();
    // Show Toast
    !hideToast &&
      account.data?.id &&
      toast({ message: logoutMsg || 'You have been logged out!', type: toastNotifType });
    return {};
  };
