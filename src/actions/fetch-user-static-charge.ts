/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { getUserStaticCharge } from '../services/api';
import { zebe } from '../utils/zebe';
import {
  FETCH_USER_STATIC_CHARGE_ERROR,
  FETCH_USER_STATIC_CHARGE_REQUEST,
  FETCH_USER_STATIC_CHARGE_SUCCESS,
} from '../constants/actions';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';

const fetchUserStaticChargeError = (error: ErrorType): Action => ({
  type: FETCH_USER_STATIC_CHARGE_ERROR,
  payload: {
    error,
  },
});

const fetchUserStaticChargeRequest = (): Action => ({
  type: FETCH_USER_STATIC_CHARGE_REQUEST,
  payload: {},
});

const fetchUserStaticChargeSuccess = (data: Record<string, any>): Action => ({
  type: FETCH_USER_STATIC_CHARGE_SUCCESS,
  payload: data,
});

export const fetchUserStaticCharge = (): ThunkAction => async (dispatch: Dispatch) => {
  dispatch(fetchUserStaticChargeRequest());
  const [err, response] = await zebe(getUserStaticCharge());

  if (err) {
    dispatch(fetchUserStaticChargeError(err));
  }

  if (response) {
    const { data } = response;
    dispatch(fetchUserStaticChargeSuccess(data.data));
    return data.data;
  }
};
