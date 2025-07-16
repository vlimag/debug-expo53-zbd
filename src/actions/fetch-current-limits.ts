/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { getCurrentWalletLimits } from '../services/api';
import { toastError } from '../utils/toast';
import {
  FETCH_CURRENT_LIMITS_ERROR,
  FETCH_CURRENT_LIMITS_REQUEST,
  FETCH_CURRENT_LIMITS_SUCCESS,
} from '../constants/actions';
import { CONFIG_ENV } from '../config/env';
import { GET_METHOD } from '../constants/api';
import type { Action, ThunkAction, Dispatch } from '../types/redux';
import type { ErrorType } from '../types/error';

const fetchCurrentLimitsError = (error: ErrorType): Action => ({
  type: FETCH_CURRENT_LIMITS_ERROR,
  payload: {
    error,
  },
});

const fetchCurrentLimitsRequest = (): Action => ({
  type: FETCH_CURRENT_LIMITS_REQUEST,
  payload: {},
});

const fetchCurrentLimitsSuccess = (data: Record<string, any>): Action => ({
  type: FETCH_CURRENT_LIMITS_SUCCESS,
  payload: data,
});

export const fetchCurrentLimits = (): ThunkAction => async (dispatch: Dispatch) => {
  dispatch(fetchCurrentLimitsRequest());

  try {
    const result = await getCurrentWalletLimits();
    const { data } = result;
    dispatch(fetchCurrentLimitsSuccess(data.data));
    return result;
  } catch (error) {
    toastError('Could not fetch Wallet limits at this time. \n Please try again.', {
      route: CONFIG_ENV.CURRENT_LIMITS_ENDPOINT,
      method: GET_METHOD,
    });
    return dispatch(fetchCurrentLimitsError(error));
  }
};
