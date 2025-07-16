/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { Linking, Platform } from 'react-native';

// Actions
import { logout } from './logout';

// Utils
import { isValidAppVersion } from '../utils/versions';
import { toastError } from '../utils/toast';
import { alert } from '../utils/alert';

// Constants
import { IOS_ZBD_APP_LINK, ANDROID_ZBD_APP_LINK } from '../constants/app-links';
import { CHECK_APP_VERSION_ERROR, CHECK_APP_VERSION_REQUEST, CHECK_APP_VERSION_SUCCESS } from '../constants/actions';
import { PLATFORM_ANDROID } from '../constants/platform';
import { LogoutReasons } from '../constants/analytics';

// Types
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';

const checkAppVersionError = (error: ErrorType): Action => ({
  type: CHECK_APP_VERSION_ERROR,
  payload: {
    error,
  },
});

const checkAppVersionRequest = (): Action => ({
  type: CHECK_APP_VERSION_REQUEST,
  payload: {},
});

const checkAppVersionSuccess = (data: Record<string, any>): Action => ({
  type: CHECK_APP_VERSION_SUCCESS,
  payload: data,
});

export const checkAppVersion = (): ThunkAction => async (dispatch: Dispatch) => {
  dispatch(checkAppVersionRequest());

  try {
    const isValid = await isValidAppVersion();

    if (isValid) {
      dispatch(
        checkAppVersionSuccess({
          isValid,
        })
      );
    } else {
      const isAndroid = PLATFORM_ANDROID === Platform.OS;
      const linkUrl = isAndroid ? ANDROID_ZBD_APP_LINK : IOS_ZBD_APP_LINK;
      const storeText = isAndroid ? 'Play' : 'App';
      alert({
        title: 'New Version Available',
        description: `Please update your app at the ${storeText} Store`,
        actions: [
          {
            text: 'Update App',
            onPress: () => {
              Linking.openURL(linkUrl);
            },
          },
        ],
      });
      toastError('Accessing from legacy app version. Logged out.');
      dispatch(logout({ signOutReason: LogoutReasons.OutdatedApp, hideToast: true }));
    }
  } catch (err) {
    dispatch(checkAppVersionError(err));
  }
};
