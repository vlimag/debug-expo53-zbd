/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import { getUsersByUserIds } from '../services/api';
import { zebe } from '../utils/zebe';
import {
  FETCH_USERS_BY_USER_IDS_SUCCESS,
  FETCH_USERS_BY_USER_IDS_REQUEST,
  FETCH_USERS_BY_USER_IDS_ERROR,
} from '../constants/actions';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';

const fetchUsersByUserIdsError = (error: ErrorType): Action => ({
  type: FETCH_USERS_BY_USER_IDS_ERROR,
  payload: {
    error,
  },
});

const fetchUsersByUserIdsRequest = (): Action => ({
  type: FETCH_USERS_BY_USER_IDS_REQUEST,
  payload: {},
});

const fetchUsersByUserIdsSuccess = (data: Array<Record<string, any>>): Action => ({
  type: FETCH_USERS_BY_USER_IDS_SUCCESS,
  payload: data,
});

export const fetchUsersByUserIds =
  (userIds: Array<string>): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(fetchUsersByUserIdsRequest());
    const [err, result] = await zebe(getUsersByUserIds(userIds));

    if (err) {
      dispatch(fetchUsersByUserIdsError(err));
    }

    if (result) {
      const { data } = result;
      dispatch(fetchUsersByUserIdsSuccess(data.data || []));
      return data.data;
    }

    return null;
  };
