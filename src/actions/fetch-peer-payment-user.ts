/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import { getUserByUsernameEmail } from '../services/api';
import { zebe } from '../utils/zebe';
import { FETCH_PEER_USERS_SUCCESS, FETCH_PEER_USERS_REQUEST, FETCH_PEER_USERS_ERROR } from '../constants/actions';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';

const fetchPeerUsersError = (error: ErrorType): Action => ({
  type: FETCH_PEER_USERS_ERROR,
  payload: {
    error,
  },
});

const fetchPeerUsersRequest = (): Action => ({
  type: FETCH_PEER_USERS_REQUEST,
  payload: {},
});

const fetchPeerUsersSuccess = (data: Array<Record<string, any>>): Action => ({
  type: FETCH_PEER_USERS_SUCCESS,
  payload: data,
});

export const fetchPeerUsers =
  (term: string): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(fetchPeerUsersRequest());
    const [err, result] = await zebe(getUserByUsernameEmail(term));

    if (err) {
      dispatch(fetchPeerUsersError(err));
    }

    if (result) {
      const { data } = result;
      dispatch(fetchPeerUsersSuccess(data.data || []));
      return data.data;
    }

    return null;
  };
