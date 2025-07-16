/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { patchUserFCMToken as patchUserFCMTokenAPI } from '../services/api';
import { zebe } from '../utils/zebe';
import {
  PATCH_USER_FCM_TOKEN_ERROR,
  PATCH_USER_FCM_TOKEN_REQUEST,
  PATCH_USER_FCM_TOKEN_SUCCESS,
} from '../constants/actions';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';

const patchUserFCMTokenError = (error: ErrorType): Action => ({
  type: PATCH_USER_FCM_TOKEN_ERROR,
  payload: {
    error,
  },
});

const patchUserFCMTokenRequest = (): Action => ({
  type: PATCH_USER_FCM_TOKEN_REQUEST,
  payload: {},
});

const patchUserFCMTokenSuccess = (): Action => ({
  type: PATCH_USER_FCM_TOKEN_SUCCESS,
  payload: {},
});

export const patchUserFCMToken =
  ({
    fcmToken,
    isActive,
    uniqueDeviceId,
  }: {
    fcmToken: string;
    uniqueDeviceId: string;
    isActive?: boolean;
  }): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(patchUserFCMTokenRequest());
    const [error, result] = await zebe(
      patchUserFCMTokenAPI({
        fcmToken,
        uniqueDeviceId,
        isActive,
      })
    );

    if (error) {
      const message = error.message || 'Unabled to patch FCM token for this User.';
      dispatch(patchUserFCMTokenError({ ...error, message }));
    }

    if (result) {
      dispatch(patchUserFCMTokenSuccess());
    }
  };
