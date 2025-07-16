/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { patchUserStaticCharge as patchUserStaticChargeAPI } from '../services/api';
import { zebe } from '../utils/zebe';
import {
  PATCH_USER_STATIC_CHARGE_ERROR,
  PATCH_USER_STATIC_CHARGE_REQUEST,
  PATCH_USER_STATIC_CHARGE_SUCCESS,
} from '../constants/actions';
import type { Action, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';

const patchUserStaticChargeError = (error: ErrorType): Action => ({
  type: PATCH_USER_STATIC_CHARGE_ERROR,
  payload: {
    error,
  },
});

const patchUserStaticChargeRequest = (): Action => ({
  type: PATCH_USER_STATIC_CHARGE_REQUEST,
  payload: {},
});

const patchUserStaticChargeSuccess = (data: Record<string, any>): Action => ({
  type: PATCH_USER_STATIC_CHARGE_SUCCESS,
  payload: data,
});

export const patchUserStaticCharge: (arg0: Record<string, any>) => ThunkAction = (patchData) => async (dispatch) => {
  dispatch(patchUserStaticChargeRequest());
  const [err, response] = await zebe(patchUserStaticChargeAPI(patchData));

  if (err) {
    dispatch(patchUserStaticChargeError(err));
  }

  if (response) {
    const { data } = response;
    dispatch(patchUserStaticChargeSuccess(data.data));
    return data.data;
  }
};
