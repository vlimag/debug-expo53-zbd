import { TROG } from '@env';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import moment from 'moment';
import { AppState, Platform } from 'react-native';
import { authorize } from 'react-native-app-auth';

// Services
import { postOAuth, setJWTTokenStorage } from '../services/api';
import CacheService from '../services/cache';
import { setOAuth2JWTTokenStorage } from '../services/oauth2-api';

// Actions
import { setIsCheckingOnboarding } from './app-setting';
import { fetchWallet } from './fetch-wallet';
import { registerUserFCMToken } from './register-fcm';
import { setValidateUserId2FA, setValidateUserSession2FA } from './two-factor-auth';

// Config & Constants
import { E2E_BYPASS_VERIFY_EMAIL } from '../../e2e/test/constants';
import { prodEnv } from '../config/env';
import { OAUTH_CONFIG } from '../config/oauth';
import {
  CLEAR_AUTH_STATUS,
  OAUTH_ERROR,
  OAUTH_REQUEST,
  OAUTH_SUCCESS,
  OAUTH_SUCCESS_WITHOUT_2FA,
} from '../constants/actions';
import { AUTH_ERR_CLIENT_ACTION, AUTH_ERR_CLIENT_ROUTE } from '../constants/analytics';
import {
  API_RATE_LIMIT,
  APPLE_TYPE,
  BITSTAMP_TYPE,
  DAILY_LIMIT,
  EMAIL_EXIST_MSG,
  UNSUPPORTED_REGION_WAF_RESPONSE,
  USE_DIFFERENT_METHOD,
} from '../constants/auth';
import {
  CANNOT_SERVE_USERS_IN_YOUR_REGION,
  FEATURE_UNAVAILABLE,
  READABLE_USE_DIFFERENT_METHOD,
  UNABLE_TO_AUTHENTICATE,
} from '../constants/messages';
import { PLATFORM_ANDROID } from '../constants/platform';
import { LOGIN_FAIL_ROUTE, OAUTH_ISSUE_ROUTE, TWO_FACTOR_LOGIN_ROUTE } from '../constants/routes';

// Types
import { OAUTH_TYPE } from '../types/account/oauth';
import type { UserType } from '../types/account/user';
import { BlockedErrorCodes, type ErrorType } from '../types/error';
import type { Action, Dispatch, GetState, ThunkAction } from '../types/redux';

// Utils
import { navigate } from '../router/navigation-service';
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';
import { getE2EOAuthData, shouldApplyE2EMocks, shouldApplyE2EMocksWithEmail } from '../utils/e2e-tests';
import { isAttestationAuthError } from '../utils/is-attestation-auth-error';
import { saveLastLogin } from '../utils/last-login';
import { storeLocation } from '../utils/location';
import { fetchOauthUserEmail } from '../utils/oauth';
import { setShowTerms } from '../utils/terms';
import { toastError } from '../utils/toast';
import { localSaveToken } from '../utils/token';
import { getUniqueDeviceId } from '../utils/unique-id';
import { fullNameObjToString, handleUserInitData } from '../utils/user';
import { zebe } from '../utils/zebe';

export const oauthError = (error: ErrorType, data: { email: string } | null, oauthProvider: string): Action => ({
  type: OAUTH_ERROR,
  payload: {
    error,
    data,
    oauthProvider,
  },
});

export const oauthRequest = (oauthType: string): Action => ({
  type: OAUTH_REQUEST,
  payload: oauthType,
});

export const oauthSuccess = (data: UserType, meta): Action => ({
  type: OAUTH_SUCCESS,
  payload: data,
  meta,
});

export const oauthSuccessWithout2FA = (data: UserType, meta): Action => ({
  type: OAUTH_SUCCESS_WITHOUT_2FA,
  payload: data,
  meta,
});

export const clearAuthStatus = (): Action => ({
  type: CLEAR_AUTH_STATUS,
  payload: {},
});

export const oauth =
  ({
    oauthProvider,
    disclosureIds,
    isLogin,
  }: {
    oauthProvider: OAUTH_TYPE;
    disclosureIds?: number[];
    isLogin?: boolean;
  }): ThunkAction =>
  async (dispatch: Dispatch, getState: GetState) => {
    dispatch(oauthRequest(oauthProvider));
    const oAuthConfig = OAUTH_CONFIG[oauthProvider];
    const uniqueDeviceId = await getUniqueDeviceId();
    let oauthPayload: any = {
      uniqueDeviceId,
    };

    let userEmail = '';

    try {
      if (oauthProvider === APPLE_TYPE) {
        // performs login request
        const appleAuthRequestResponse = await appleAuth.performRequest({
          requestedOperation: oAuthConfig.requestedOperation,
          requestedScopes: oAuthConfig.scopes,
        });
        const {
          user: appleReqUser,
          email,
          // only the first time will have value, after that it's all null
          fullName, // only the first time will have value, after that it's all null
        } = appleAuthRequestResponse;
        userEmail = email || '';
        // get current authentication state for user
        // /!\ This method must be tested on a real device. On the iOS simulator it always throws an error.
        const credentialState = await appleAuth.getCredentialStateForUser(appleReqUser);

        // use credentialState response to ensure the user is authenticated
        if (credentialState === appleAuth.State.AUTHORIZED) {
          const name = fullNameObjToString(fullName);
          // user is authenticated
          oauthPayload = {
            ...oauthPayload,
            disclosureIds,
            oauthProvider,
            code: appleAuthRequestResponse.authorizationCode,
            data: {
              email,
              name,
            },
          };
        } else {
          toastError('Error signing in.');
          dispatch(
            oauthError(
              {
                attemptedPlatformCall: false,
                clientAction: AUTH_ERR_CLIENT_ACTION.CUSTOM_ERROR_TOAST,
                clientCustomToast: 'Error signing in.',
              },
              { email: userEmail || '' },
              oauthProvider
            )
          );
          return;
        }
      } else {
        let authResult;

        try {
          const authorizeParams = { ...oAuthConfig };

          if (Platform.OS === PLATFORM_ANDROID) {
            authorizeParams.androidAllowCustomBrowsers = ['chrome'];
            authorizeParams.dangerouslyAllowInsecureHttpRequests = true;
          }
          /* eslint-disable no-await-in-loop */
          while (AppState.currentState !== 'active') {
            await new Promise((resolve) => setTimeout(resolve, 100));
          }

          /* eslint-disable no-await-in-loop */
          console.log('TESTTTTTT')
          authResult = await authorize(authorizeParams);
          console.log('TESTTTTTT 2')
          userEmail = await fetchOauthUserEmail(authResult.accessToken);
        } catch (error) {
          __DEV__ && console.log('Error signing innnnn:', error);
          let toastMsg = '';
          if (error.message === 'Error not specified.' && Platform.OS === PLATFORM_ANDROID) {
            toastMsg = 'Please make sure Google Chrome is enabled.';
          } else if (oauthProvider === BITSTAMP_TYPE)
            toastMsg = 'Bitstamp integration is not active for your user. Please contact support to learn more.';
          else toastMsg = 'Error signing in.';
          dispatch(
            oauthError(
              {
                clientErrorMessage: `OAuth Library Error: ${error.message}`,
                attemptedPlatformCall: false,
                clientAction: AUTH_ERR_CLIENT_ACTION.CUSTOM_ERROR_TOAST,
                clientCustomToast: toastMsg,
              },
              { email: userEmail || '' },
              oauthProvider
            )
          );

          toastError(toastMsg);

          if (shouldApplyE2EMocks()) {
            const oauthE2EData = await getE2EOAuthData();
            userEmail = `e2euser+random${E2E_BYPASS_VERIFY_EMAIL}`;
            authResult = {
              accessToken: oauthE2EData.access_token,
              tokenType: oauthE2EData.token_type,
              refreshToken: TROG,
              // setting up new date to 1h from now in UTC and iso string
              accessTokenExpirationDate: moment().add(1, 'hour').utc().toISOString(),
            };
          } else return;
        }

        const { accessToken, refreshToken, accessTokenExpirationDate, tokenType } = authResult;

        oauthPayload = {
          ...oauthPayload,
          oauthProvider,
          accessToken,
          refreshToken,
          accessTokenExpirationDate,
          tokenType,
          email: userEmail, // used to bypass attestation in lower envs
          disclosureIds,
        };
      }

      const [err, result] = await zebe(postOAuth(oauthPayload as any));

      if (shouldApplyE2EMocksWithEmail({ email: userEmail })) {
        // Debugging eventual errors and results from NR
        if (err)
          newRelicLog({
            eventName: 'app_e2e_user_log_oauth_signup_error',
            message: `BROWSER STACK TEST - OAUTH SIGNUP ERROR - Email: ${userEmail} ENV - ${prodEnv} - ${JSON.stringify(
              err
            )}`,
            error: err,
          });

        if (result)
          newRelicLog({
            eventName: 'app_e2e_user_log_oauth_signup_result',
            message: `BROWSER STACK TEST - OAUTH SIGNUP RESULT - Email: ${userEmail} - ENV - ${prodEnv} - ${JSON.stringify(
              result
            )}`,
          });
      }

      if (err) {
        // TODO: refactor all this error handling
        const eventProps: any = {
          attemptedPlatformCall: true,
          clientAction: AUTH_ERR_CLIENT_ACTION.CUSTOM_ERROR_TOAST,
        };
        let errorToastMsg: string = '';

        const { attestationError, attestationErrorRoute } = isAttestationAuthError(err);

        newRelicLog({
          message: 'oauth-error',
          eventName: 'app_oauth_error',
          error: err,
          level: NewRelicLogLevel.Error,
          errorCode: err.errorCode,
          result,
          oauthPayload,
        });

        if (attestationError) {
          eventProps.clientAction = AUTH_ERR_CLIENT_ACTION.CLIENT_ROUTE;
          eventProps.clientRoute = attestationErrorRoute;
        } else if (err.hideToast) {
          eventProps.clientAction = AUTH_ERR_CLIENT_ACTION.CLIENT_ROUTE;
          eventProps.clientRoute = err.clientRoute || '';
          if (err.errorCode === BlockedErrorCodes.BlockedByDisclosures) {
            navigate(err.clientRoute || '', { provider: oauthProvider, isLogin });
          }
        } else if (err.message?.includes('IP address within not-allowed region::') || err?.unsupportedRegion) {
          const errMessageSplit = err.message?.split('::');
          const hasRegion = Array.isArray(errMessageSplit) && errMessageSplit.length > 1 && errMessageSplit[1];
          if (hasRegion)
            errorToastMsg = `Unfortunately we cannot serve users in ${hasRegion}. Contact support to learn more.`;
          else errorToastMsg = CANNOT_SERVE_USERS_IN_YOUR_REGION;
          eventProps.clientCustomToast = errorToastMsg;
        } else if (err.message?.includes(EMAIL_EXIST_MSG)) {
          eventProps.clientAction = AUTH_ERR_CLIENT_ACTION.CLIENT_ROUTE;
          eventProps.clientRoute = AUTH_ERR_CLIENT_ROUTE.WRONG_PROVIDER;
          navigate(LOGIN_FAIL_ROUTE);
        } else if (err.message?.includes(UNSUPPORTED_REGION_WAF_RESPONSE)) {
          errorToastMsg = 'Unfortunately we cannot serve users in your region. Contact support to learn more.';
        } else if (err.message?.includes(USE_DIFFERENT_METHOD)) {
          errorToastMsg = READABLE_USE_DIFFERENT_METHOD;
        } else if (err.message?.includes(FEATURE_UNAVAILABLE)) {
          errorToastMsg = FEATURE_UNAVAILABLE;
        } else if (err.message?.includes('provider')) {
          eventProps.clientAction = AUTH_ERR_CLIENT_ACTION.CLIENT_ROUTE;
          eventProps.clientRoute = AUTH_ERR_CLIENT_ROUTE.OAUTH_ISSUE;
          navigate(OAUTH_ISSUE_ROUTE);
        } else if (err.message?.includes(DAILY_LIMIT) || err.message?.includes(API_RATE_LIMIT)) {
          eventProps.clientAction = AUTH_ERR_CLIENT_ACTION.CUSTOM_ERROR_TOAST;
          errorToastMsg = UNABLE_TO_AUTHENTICATE;
        } else {
          errorToastMsg = err?.message || 'Error signing in.';
          eventProps.clientAction = err?.message
            ? AUTH_ERR_CLIENT_ACTION.PLATFORM_ERROR_TOAST
            : AUTH_ERR_CLIENT_ACTION.CUSTOM_ERROR_TOAST;
        }
        eventProps.clientCustomToast =
          eventProps.clientAction === AUTH_ERR_CLIENT_ACTION.CUSTOM_ERROR_TOAST ? errorToastMsg : '';
        errorToastMsg &&
          toastError(errorToastMsg, {
            route: err?.route,
            method: err?.method,
            code: err?.code,
            message: err?.message,
          });
        dispatch(oauthError({ ...err, ...eventProps }, { email: userEmail || '' }, oauthProvider));
        return;
      }

      if (result && result.data) {
        const { data: resultData } = result;
        const { data } = resultData;

        // If user has 2FA enabled, run throgh 2FA flow first
        if (data.user.is2faEnabled) {
          dispatch(clearAuthStatus());
          dispatch(setValidateUserId2FA(data.user.id));
          dispatch(setValidateUserSession2FA(data.user.sessionId));
          // Navigate to 2FA
          navigate(TWO_FACTOR_LOGIN_ROUTE, {
            user: data.user,
          });
          saveLastLogin(oauthProvider);
        } else {
          data.isNewUser && (await dispatch(setIsCheckingOnboarding(true)));
          const [error] = await zebe(localSaveToken(data.token));

          if (error) {
            console.log('Could not save JWT token to local storage.');
          }

          // Store JWT Token
          setJWTTokenStorage(data.token);
          setOAuth2JWTTokenStorage(data.token);

          // Set user id for unleash context and analytics
          handleUserInitData(data.user, getState);

          // E2E Mocks to test sign up flow
          if (shouldApplyE2EMocksWithEmail({ email: data.user.email })) {
            data.isNewUser = true;
            data.user.isEmailVerified = false;
            data.user.name = '';
          }

          dispatch(
            oauthSuccessWithout2FA(data.user, {
              oauthProvider,
              isNewUser: data.isNewUser,
            })
          );

          // Caching Service
          CacheService.setUserId(data.user.id);

          // Fetch Wallet
          if (data.user.userWalletId) {
            const [walletErr] = await zebe(dispatch(fetchWallet()));

            if (walletErr) {
              console.log('Cannot fetch wallet.');
            }
          }

          saveLastLogin(oauthProvider);

          // Storing users location in Magneto
          if (data.isNewUser) {
            storeLocation();
            setShowTerms();
            return;
          }

          try {
            // Push FCM Token to the backend to active push notification
            await dispatch(registerUserFCMToken());
          } catch (err) {
            console.log('Error setting up notification tokens:', err);
          }

          return {};
        }
      }
    } catch (error) {
      dispatch(oauthError(error, { email: userEmail || '' }, oauthProvider));
    }
  };
