/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import {
  REGISTER_USER_FCM_TOKEN_ERROR,
  REGISTER_USER_FCM_TOKEN_REQUEST,
  REGISTER_USER_FCM_TOKEN_SUCCESS,
} from '../constants/actions';
import { localGetFCMToken } from '../utils/token';
import { postRegisterUserFCMToken } from '../services/api';
import { getUniqueDeviceId } from '../utils/unique-id';
import { zebe } from '../utils/zebe';
import type { Action, GetState, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';

const registerUserFCMTokenError = (error: ErrorType): Action => ({
  type: REGISTER_USER_FCM_TOKEN_ERROR,
  payload: {
    error,
  },
});

const registerUserFCMTokenRequest = (): Action => ({
  type: REGISTER_USER_FCM_TOKEN_REQUEST,
  payload: {},
});

const registerUserFCMTokenSuccess = (): Action => ({
  type: REGISTER_USER_FCM_TOKEN_SUCCESS,
  payload: {},
});

export const registerUserFCMToken = (): ThunkAction => async (dispatch: Dispatch, getState: GetState) => {
  dispatch(registerUserFCMTokenRequest());
  const appState = getState();
  const {
    appSetting: { fcmToken },
  } = appState;
  const uniqueDeviceId = await getUniqueDeviceId();
  // Get local FCM Token stored
  const localFCMToken = await localGetFCMToken();
  const fcmTokenValue = fcmToken || localFCMToken;
  const [error, result] = await zebe(
    postRegisterUserFCMToken({
      uniqueDeviceId,
      fcmToken: fcmTokenValue,
    })
  );

  if (error) {
    const message = error.message || 'Unabled to set FCM token for this User.';
    dispatch(registerUserFCMTokenError({ ...error, message }));
  }

  if (result) {
    dispatch(registerUserFCMTokenSuccess());
  }
};
