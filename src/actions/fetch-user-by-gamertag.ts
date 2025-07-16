/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { getUserByGamertag } from '../services/public-api';
import { zebe } from '../utils/zebe';
import {
  PUBLIC_FETCH_USER_BY_GAMERTAG_ERROR,
  PUBLIC_FETCH_USER_BY_GAMERTAG_REQUEST,
  PUBLIC_FETCH_USER_BY_GAMERTAG_SUCCESS,
} from '../constants/actions';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';

const fetchUserByGamertagError = (error: ErrorType): Action => ({
  type: PUBLIC_FETCH_USER_BY_GAMERTAG_ERROR,
  payload: {
    error,
  },
});

const fetchUserByGamertagRequest = (): Action => ({
  type: PUBLIC_FETCH_USER_BY_GAMERTAG_REQUEST,
  payload: {},
});

const fetchUserByGamertagSuccess = (data: Record<string, any>): Action => ({
  type: PUBLIC_FETCH_USER_BY_GAMERTAG_SUCCESS,
  payload: data,
});

export const fetchUserByGamertag =
  (gamertag: string): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(fetchUserByGamertagRequest());
    const [err, response] = await zebe(getUserByGamertag(gamertag));

    if (err) {
      dispatch(fetchUserByGamertagError(err));
    }

    if (response) {
      const { data } = response;
      dispatch(fetchUserByGamertagSuccess(data.data));
      return data.data;
    }
  };
