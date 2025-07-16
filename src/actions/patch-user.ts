/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { PATCH_USER_ERROR, PATCH_USER_REQUEST, PATCH_USER_SUCCESS } from '../constants/actions';
import { patchUser as apiPatchUser, setJWTTokenStorage } from '../services/api';
import { fetchUser } from './user';
import { localSaveToken } from '../utils/token';
import { zebe } from '../utils/zebe';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { PatchUserPayloadType, UserType } from '../types/account/user';
import type { ErrorType } from '../types/error';

const patchUserError = (error: ErrorType): Action => ({
  type: PATCH_USER_ERROR,
  payload: {
    error,
  },
});

const patchUserRequest = (): Action => ({
  type: PATCH_USER_REQUEST,
  payload: {},
});

const patchUserSuccess = (data: UserType): Action => ({
  type: PATCH_USER_SUCCESS,
  payload: data,
});

export const patchUser =
  (userData: PatchUserPayloadType): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(patchUserRequest());
    const [error, result] = await zebe(apiPatchUser(userData));
    if (error) dispatch(patchUserError(error));

    if (result) {
      const {
        data: { data, token },
      } = result;
      const [err] = await zebe(localSaveToken(token));

      if (err) {
        console.log('Could not save JWT token to local storage.');
      }

      dispatch(fetchUser());
      setJWTTokenStorage(token);
      dispatch(patchUserSuccess(data.user));
      return data.user;
    }
  };
