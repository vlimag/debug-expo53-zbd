/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// Utils & Services
import { encodeURI } from 'js-base64';

import { zebe } from '../utils/zebe';
import { localSaveToken } from '../utils/token';
import { saveLastLogin } from '../utils/last-login';
import { getUniqueDeviceId } from '../utils/unique-id';
import { navigate } from '../router/navigation-service';
import { toastError } from '../utils/toast';
import { postLogin, setCommonHeader, setJWTTokenStorage } from '../services/api';
import { setOAuth2JWTTokenStorage } from '../services/oauth2-api';
import { isAttestationAuthError } from '../utils/is-attestation-auth-error';
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';
import { isProwlerUser } from '../utils/e2e-tests';
import CacheService from '../services/cache';

// Actions
import { fetchUser } from './user';
import { fetchWallet } from './fetch-wallet';
import { registerUserFCMToken } from './register-fcm';
import { setValidateUserId2FA, setValidateUserSession2FA } from './two-factor-auth';
import { clearAuthStatus } from './oauth';

// Config & Constants
import {
  LOGIN_ERROR,
  LOGIN_REQUEST,
  LOGIN_SUCCESS,
  LOGIN_SUCCESS_WITHOUT_2FA,
  LOGIN_TWO_FACTOR_ENABLED,
  CLEAR_AUTH_ERRORS,
} from '../constants/actions';
import { LOGIN_FAIL_ROUTE, TWO_FACTOR_LOGIN_ROUTE, ACCOUNT_SUSPENDED_ROUTE } from '../constants/routes';
import { EMAIL_EXIST_MSG, ACCOUNT_SUSPENDED, DAILY_LIMIT, API_RATE_LIMIT } from '../constants/auth';
import { AUTH_ERR_CLIENT_ACTION, AUTH_ERR_CLIENT_ROUTE } from '../constants/analytics';
import { UNABLE_TO_AUTHENTICATE } from '../constants/messages';
import { prodEnv } from '../config/env';

// Types
import type { ErrorType } from '../types/error';
import type { Action, ThunkAction, Dispatch } from '../types/redux';
import type { LoginUserParamsType, UserType } from '../types/account/user';
import { USER_TYPE_TAG_HEADER, backendTarget } from '../constants/api';
import { removeCharsAtPositions } from '../utils/string';

const isLoggingInTwoFactorEnabled = (): Action => ({
  type: LOGIN_TWO_FACTOR_ENABLED,
  payload: {},
});

const loginError = (error: ErrorType, data: { email: string }, showErrorToast?: boolean): Action => ({
  type: LOGIN_ERROR,
  payload: {
    error,
    data,
    showErrorToast,
  },
});

const loginRequest = (email: string): Action => ({
  type: LOGIN_REQUEST,
  payload: {
    email,
  },
});

const loginSuccess = (data: UserType): Action => ({
  type: LOGIN_SUCCESS,
  payload: data,
});

const loginSuccessWithout2FA = (user): Action => ({
  type: LOGIN_SUCCESS_WITHOUT_2FA,
  payload: user,
});

export const clearAuthErrors = (): Action => ({
  type: CLEAR_AUTH_ERRORS,
  payload: {},
});

export const login =
  (user: LoginUserParamsType): ThunkAction =>
  async (dispatch: Dispatch) => {
    const { email, password } = user;
    const formattedEmail = email.trim().toLowerCase();
    dispatch(loginRequest(formattedEmail));
    const uniqueDeviceId = await getUniqueDeviceId();
    const [err, result] = await zebe(
      postLogin({
        password,
        email: formattedEmail,
        uniqueDeviceId,
      })
    );

    if (isProwlerUser({ email })) {
      // Debugging eventual errors and results from NR
      if (err)
        newRelicLog({
          eventName: 'app_prowler_user_log_sign_in_error',
          level: NewRelicLogLevel.Error,
          error: err,
          message: `BROWSER STACK TEST - SIGN IN ERROR - ENV - ${prodEnv} - ${JSON.stringify(err)}`,
        });
      if (result)
        newRelicLog({
          eventName: 'app_prowler_user_log_sign_in_result',
          message: `BROWSER STACK TEST - SIGN IN RESULT - ENV - ${prodEnv} - ${JSON.stringify(result)}`,
        });
    }

    if (err) {
      if (err.message?.includes(EMAIL_EXIST_MSG)) {
        navigate(LOGIN_FAIL_ROUTE);
        dispatch(
          loginError(
            {
              ...err,
              clientRoute: AUTH_ERR_CLIENT_ROUTE.WRONG_PROVIDER,
              clientAction: AUTH_ERR_CLIENT_ACTION.CLIENT_ROUTE,
            },
            { email: formattedEmail },
            false
          )
        );
        return;
      }

      if (err.message?.includes(DAILY_LIMIT) || err.message?.includes(API_RATE_LIMIT)) {
        dispatch(
          loginError(
            {
              ...err,
              clientAction: AUTH_ERR_CLIENT_ACTION.CUSTOM_ERROR_TOAST,
              clientCustomToast: UNABLE_TO_AUTHENTICATE,
            },
            { email: formattedEmail },
            true
          )
        );
        return;
      }

      if (err.message?.includes(ACCOUNT_SUSPENDED)) {
        navigate(ACCOUNT_SUSPENDED_ROUTE);
        dispatch(
          loginError(
            {
              ...err,
              clientRoute: AUTH_ERR_CLIENT_ROUTE.ACCOUNT_SUSPENDED,
              clientAction: AUTH_ERR_CLIENT_ACTION.CLIENT_ROUTE,
            },
            { email: formattedEmail },
            false
          )
        );
        return;
      }

      const { attestationError, attestationErrorRoute } = isAttestationAuthError(err);

      dispatch(
        loginError(
          {
            ...err,
            message: err.message,
            clientRoute: attestationError ? attestationErrorRoute : err.clientRoute || '',
            clientAction:
              attestationError || err.clientRoute
                ? AUTH_ERR_CLIENT_ACTION.CLIENT_ROUTE
                : AUTH_ERR_CLIENT_ACTION.PLATFORM_ERROR_TOAST,
          },
          { email: formattedEmail },
          !attestationError
        )
      );

      console.log({
        err,
      });
    }

    if (result?.data?.data?.user) {
      const { data: resultData } = result;
      const { data } = resultData;

      setCommonHeader({
        header: USER_TYPE_TAG_HEADER,
        target: [backendTarget.platform],
        value: removeCharsAtPositions({ string: encodeURI(formattedEmail) }),
      });

      // If user has 2FA enabled, run throgh 2FA flow first
      if (data.user.is2faEnabled) {
        dispatch(clearAuthStatus());
        dispatch(isLoggingInTwoFactorEnabled());
        dispatch(loginSuccess(data.user));
        dispatch(setValidateUserId2FA(data.user.id));
        dispatch(setValidateUserSession2FA(data.user.sessionId));
        // Navigate to 2FA
        navigate(TWO_FACTOR_LOGIN_ROUTE, {
          user: data.user,
        });
        saveLastLogin('email');
      } else {
        const [error] = await zebe(localSaveToken(data.token));

        if (error) {
          console.log('Could not save JWT token to local storage.');
        }

        // Store JWT Token
        setJWTTokenStorage(data.token);
        setOAuth2JWTTokenStorage(data.token);
        const userData = await dispatch(fetchUser());

        // Caching Service
        CacheService.setUserId(data.user.id);

        // For event tracking
        // This action is not handled by reducer
        dispatch(loginSuccessWithout2FA(userData));
        // Push FCM Token to the backend to active push notification
        await dispatch(registerUserFCMToken());

        // Fetch Wallet
        if (data.user.userWalletId) {
          const [walletErr] = await zebe(dispatch(fetchWallet()));

          if (walletErr) {
            toastError('Issue fetching your Wallet information. Try again.', {
              route: walletErr.route,
              method: walletErr.method,
              code: walletErr.code,
              message: walletErr.message,
            });
          }
        }

        saveLastLogin('email');
        return data.user;
      }
    }
  };
