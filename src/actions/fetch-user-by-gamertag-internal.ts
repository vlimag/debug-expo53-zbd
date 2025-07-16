/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { getOneUserByGamerTagExact } from '../services/api';
import { zebe } from '../utils/zebe';
import {
  FETCH_USER_BY_GAMERTAG_INTERNAL_ERROR,
  FETCH_USER_BY_GAMERTAG_INTERNAL_REQUEST,
  FETCH_USER_BY_GAMERTAG_INTERNAL_SUCCESS,
} from '../constants/actions';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';

const fetchUserByGamertagInternalError = (error: ErrorType): Action => ({
  type: FETCH_USER_BY_GAMERTAG_INTERNAL_ERROR,
  payload: {
    error,
  },
});

const fetchUserByGamertagInternalRequest = (): Action => ({
  type: FETCH_USER_BY_GAMERTAG_INTERNAL_REQUEST,
  payload: {},
});

const fetchUserByGamertagInternalSuccess = (data: Record<string, any>): Action => ({
  type: FETCH_USER_BY_GAMERTAG_INTERNAL_SUCCESS,
  payload: data,
});

export const fetchUserByGamertagInternal =
  (gamertag: string): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(fetchUserByGamertagInternalRequest());
    const [err, response] = await zebe(getOneUserByGamerTagExact(gamertag));

    if (err) {
      dispatch(fetchUserByGamertagInternalError(err));
    }

    if (response) {
      const { data } = response;
      dispatch(fetchUserByGamertagInternalSuccess(data.data));
      return data.data;
    }
  };
