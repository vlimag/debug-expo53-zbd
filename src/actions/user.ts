/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import * as RNLocalize from 'react-native-localize';

// Utils
import { zebe } from '../utils/zebe';
import { localSaveToken } from '../utils/token';
import { handleUserInitData } from '../utils/user';
import { handleIsVerifiedEvent } from '../utils/id-verification';
import { logoutUnauthorized } from '../utils/api';
import { toastError } from '../utils/toast';

// Actions
import { logout } from './logout';

// Services
import { setOAuth2JWTTokenStorage } from '../services/oauth2-api';
import {
  getUser,
  // getUserV2,
  patchBirthday,
  setBirthday,
  setJWTTokenStorage,
} from '../services/api';

// Constants
import {
  FETCH_USER_ERROR,
  FETCH_USER_REQUEST,
  FETCH_USER_SUCCESS,
  SET_DEVICE_LOCATION,
  SET_USER_COUNTRY,
  UPDATE_LOCAL_ZBD_PFP,
} from '../constants/actions';
import { LogoutReasons } from '../constants/analytics';
import { SIGNOUT_REASONS } from '../constants/auth';

// Types
import type { ErrorType } from '../types/error';
import type { UserType } from '../types/account/user';
import type { Action, GetState, Dispatch, ThunkAction } from '../types/redux';

const fetchUserError = (error: ErrorType): Action => ({
  type: FETCH_USER_ERROR,
  payload: {
    error,
  },
});

const fetchUserRequest = (): Action => ({
  type: FETCH_USER_REQUEST,
  payload: {},
});

const fetchUserSuccess = (data: UserType): Action => ({
  type: FETCH_USER_SUCCESS,
  payload: data,
});

export const fetchUser: (param?: { e2eTestUser: boolean }) => ThunkAction =
  (param) => async (dispatch: Dispatch, getState: GetState) => {
    dispatch(fetchUserRequest());

    try {
      // V2 is the new endpoint
      // Previous one still have used data that is not migrated to V2
      // and will be removed in the future
      const result = await getUser();
      // const resultV2 = await getUserV2();
      const { data } = result;
      // const { data: dataV2 } = resultV2;

      const [error] = await zebe(localSaveToken(data.token));

      if (error) console.log('Could not save JWT token to local storage.');
      setJWTTokenStorage(data.token);
      setOAuth2JWTTokenStorage(data.token);

      dispatch(
        fetchUserSuccess({
          // ...dataV2.data,
          ...data.data,
          isEmailVerified: param?.e2eTestUser ? true : data.data.isEmailVerified,
        })
      );

      data?.data?.id && handleUserInitData(data.data, getState);

      handleIsVerifiedEvent({
        isIdVerified: data?.data?.isIdVerified,
      });

      return data?.data;
    } catch (error) {
      // handling logout error here instead of error middleware
      // to avoid dependency cycle
      // logs out on 401 (invalid token) or 439 (from t3 unsupported region)
      if (logoutUnauthorized(error)) {
        const toastMessage = SIGNOUT_REASONS[error.code] || 'Session expired. Logged out.';
        toastError(toastMessage, error);
        return dispatch(
          logout({
            signOutReason: error.code === 401 ? LogoutReasons.JwtExpired : LogoutReasons.UnsupportedRegion,
            hideToast: true,
          })
        );
      }
      console.log('Error on fetchUser: ', error);
      dispatch(fetchUserError(error));
    }
  };

export const setUserLocation = (): Action => ({
  type: SET_DEVICE_LOCATION,
  payload: RNLocalize.getCountry() || 'US',
});

export const setLocalZBDPfp = (uri): Action => ({
  type: UPDATE_LOCAL_ZBD_PFP,
  payload: uri,
});

export const setCountry = (country: string | null): Action => ({
  type: SET_USER_COUNTRY,
  payload: { country },
});

export const setUserBirthday: (params: any) => () => Promise<any> = (params: any) => async () => {
  try {
    const requestAction = params?.isBDSet ? patchBirthday : setBirthday;

    const [setError, setResult] = await zebe(requestAction(params));

    if (setResult?.data?.success) {
      return setResult.data;
    }

    if (setError) {
      console.log('Error setting birthday', setError);
      throw new Error(setError?.message || 'Error setting birthday');
    }
  } catch (error) {
    console.log('ERR: Setting Birthday - ', error);
  }
};
