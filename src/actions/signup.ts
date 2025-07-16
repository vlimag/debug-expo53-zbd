/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// Utils
import { saveLastLogin } from '../utils/last-login';
import { localSaveToken } from '../utils/token';
import { getUniqueDeviceId } from '../utils/unique-id';
import { zebe } from '../utils/zebe';
import { storeLocation } from '../utils/location';
import { isAttestationAuthError } from '../utils/is-attestation-auth-error';
import { shouldApplyE2EMocksWithEmail } from '../utils/e2e-tests';
import { handleUserInitData } from '../utils/user';

// Services
import { postSignUp, setJWTTokenStorage } from '../services/api';
import { setOAuth2JWTTokenStorage } from '../services/oauth2-api';
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';
import CacheService from '../services/cache';

// Actions
import { registerUserFCMToken } from './register-fcm';
import { setIsCheckingOnboarding } from './app-setting';

// Constants
import { prodEnv } from '../config/env';
import { AUTH_ERR_CLIENT_ACTION } from '../constants/analytics';
import { SIGN_UP_ERROR, SIGN_UP_REQUEST, SIGN_UP_SUCCESS } from '../constants/actions';
import { API_RATE_LIMIT, DAILY_LIMIT, EMAIL_HAS_BEEN_TAKEN } from '../constants/auth';
import { ACCOUNT_ALREADY_EXISTS, UNABLE_TO_AUTHENTICATE } from '../constants/messages';

// Types
import type { Action, Dispatch, GetState, ThunkAction } from '../types/redux';
import type { SignUpUserPayloadType, UserType } from '../types/account/user';
import type { ErrorType } from '../types/error';

const signUpError = (error: ErrorType, data: { email: string }, showErrorToast?: boolean): Action => ({
  type: SIGN_UP_ERROR,
  payload: {
    error,
    data,
    showErrorToast,
  },
});

const signUpRequest = (data: SignUpUserPayloadType): Action => ({
  type: SIGN_UP_REQUEST,
  payload: data,
});

const signUpSuccess = (data: UserType): Action => ({
  type: SIGN_UP_SUCCESS,
  payload: data,
});

export const signUp =
  (user: SignUpUserPayloadType): ThunkAction =>
  async (dispatch: Dispatch, getState: GetState) => {
    dispatch(signUpRequest({ ...user }));
    const uniqueDeviceId = await getUniqueDeviceId();
    const [error, result] = await zebe(postSignUp({ ...user, uniqueDeviceId }));

    if (!error) await dispatch(setIsCheckingOnboarding(true));

    if (shouldApplyE2EMocksWithEmail({ email: user.email })) {
      // Debugging eventual errors and results from NR
      if (error)
        newRelicLog({
          eventName: 'app_e2e_signup_error',
          level: NewRelicLogLevel.Error,
          message: `BROWSER STACK TEST - SIGNUP ERROR - ENV - ${prodEnv} - ${JSON.stringify(error)}`,
          error,
        });
      if (result)
        newRelicLog({
          eventName: 'app_e2e_signup_result',
          message: `BROWSER STACK TEST - SIGNUP RESULT - ENV - ${prodEnv} - ${JSON.stringify(result)}`,
        });
    }

    if (error) {
      if (error.message?.includes(DAILY_LIMIT) || error.message?.includes(API_RATE_LIMIT)) {
        dispatch(
          signUpError(
            {
              ...error,
              clientAction: AUTH_ERR_CLIENT_ACTION.CUSTOM_ERROR_TOAST,
              clientCustomToast: UNABLE_TO_AUTHENTICATE,
            },
            { email: user.email },
            true
          )
        );
        return;
      }

      const { attestationError, attestationErrorRoute } = isAttestationAuthError(error);

      const clientCustomToast = error?.message?.includes(EMAIL_HAS_BEEN_TAKEN) ? ACCOUNT_ALREADY_EXISTS : undefined;

      dispatch(
        signUpError(
          {
            ...error,
            message: error.message,
            clientCustomToast,
            clientRoute: attestationError ? attestationErrorRoute : error.clientRoute || '',
            clientAction:
              attestationError || error.clientRoute
                ? AUTH_ERR_CLIENT_ACTION.CLIENT_ROUTE
                : clientCustomToast
                ? AUTH_ERR_CLIENT_ACTION.CUSTOM_ERROR_TOAST
                : AUTH_ERR_CLIENT_ACTION.PLATFORM_ERROR_TOAST,
          },
          { email: user.email },
          !attestationError
        )
      );
    }

    if (result) {
      const {
        data: { data: resultData },
      } = result;

      const [err] = await zebe(localSaveToken(resultData.token));

      if (err) {
        console.log('Could not save JWT token to local storage.');
      }

      // JWT Token
      setJWTTokenStorage(resultData.token);
      setOAuth2JWTTokenStorage(resultData.token);

      // Caching Service
      CacheService.setUserId(resultData.user.id);
      handleUserInitData(resultData.user, getState);

      // Push FCM Token to the backend to active push notification
      await dispatch(registerUserFCMToken());

      // User Reducer
      await dispatch(signUpSuccess(resultData.user));
      saveLastLogin('email');
      storeLocation();
    }
  };
