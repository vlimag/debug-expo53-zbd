/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import {
  FETCH_USERNAME_AVAILABILITY_ERROR,
  FETCH_USERNAME_AVAILABILITY_REQUEST,
  FETCH_USERNAME_AVAILABILITY_SUCCESS,
} from '../constants/actions';
import { getUsernameAvailability } from '../services/api';
import { zebe } from '../utils/zebe';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';

const fetchUsernameAvailabilityError = (error: ErrorType): Action => ({
  type: FETCH_USERNAME_AVAILABILITY_ERROR,
  payload: {
    error,
  },
});

const fetchUsernameAvailabilityRequest = (): Action => ({
  type: FETCH_USERNAME_AVAILABILITY_REQUEST,
  payload: {},
});

const fetchUsernameAvailabilitySuccess = (data: Record<string, any>): Action => ({
  type: FETCH_USERNAME_AVAILABILITY_SUCCESS,
  payload: data,
});

export const fetchUsernameAvailability =
  (username: string): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(fetchUsernameAvailabilityRequest());
    const [err, result] = await zebe(getUsernameAvailability(username));

    if (err) {
      dispatch(fetchUsernameAvailabilityError(err));
    }

    if (result) {
      const { data } = result;
      dispatch(fetchUsernameAvailabilitySuccess(data.data));
      return data.data;
    }
  };
