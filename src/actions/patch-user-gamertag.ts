/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// Services
import { patchUser as apiPatchUser, setJWTTokenStorage } from '../services/api';
import { setOAuth2JWTTokenStorage } from '../services/oauth2-api';

// Actions
import { fetchUser } from './user';

// Utils
import { localSaveToken } from '../utils/token';
import { zebe } from '../utils/zebe';
import { navigate } from '../router/navigation-service';

// Constants
import { HOME_ROUTE } from '../constants/routes';
import {
  PATCH_USER_GAMERTAG_ERROR,
  PATCH_USER_GAMERTAG_REQUEST,
  PATCH_USER_GAMERTAG_SUCCESS,
} from '../constants/actions';
// Types
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { UserType } from '../types/account/user';
import type { ErrorType } from '../types/error';

const patchUserGamerTagError = (error: ErrorType): Action => ({
  type: PATCH_USER_GAMERTAG_ERROR,
  payload: {
    error,
  },
});

const patchUserGamerTagRequest = (): Action => ({
  type: PATCH_USER_GAMERTAG_REQUEST,
  payload: {},
});

const patchUserGamerTagSuccess = (data: UserType): Action => ({
  type: PATCH_USER_GAMERTAG_SUCCESS,
  payload: data,
});

export const patchUserGamerTag =
  (gamerTag: string): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(patchUserGamerTagRequest());
    const [error, result] = await zebe(
      apiPatchUser({
        username: gamerTag,
      })
    );

    if (error) {
      dispatch(patchUserGamerTagError(error));
      return { success: false, message: error.message, data: {} };
    }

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
      setOAuth2JWTTokenStorage(token);
      dispatch(patchUserGamerTagSuccess(data.user));

      if (data.user && data.user.username === gamerTag) navigate(HOME_ROUTE);
      return { success: true, message: '', data: data.user };
    }
  };
