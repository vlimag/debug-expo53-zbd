import { navigate } from '../router/navigation-service';
import { fetchWallet } from './fetch-wallet';
import { fetchUser } from './user';

// Services
import {
  postTwoFactorAuth,
  setJWTTokenStorage,
  postTwoFactorValidate,
  postEnableTwoFactor,
  postDisableTwoFactor,
  get2FABackupCode,
  validate2FABackupCode as validate2FABackupCodeAPI,
} from '../services/api';
import { setOAuth2JWTTokenStorage } from '../services/oauth2-api';

// Utils
import { localSaveToken } from '../utils/token';
import { toastError, toastSuccess } from '../utils/toast';
import { registerUserFCMToken } from './register-fcm';
import { zebe } from '../utils/zebe';

// Constants
import { HOME_ROUTE, TWO_FACTOR_AUTH_SUCCESS_ROUTE, SECURITY_SETTINGS_ROUTE } from '../constants/routes';
import {
  CREATE_2FA_ERROR,
  CREATE_2FA_REQUEST,
  CREATE_2FA_SUCCESS,
  RESET_2FA_AUTH_STATE,
  VALIDATE_2FA_TOKEN_ERROR,
  VALIDATE_2FA_TOKEN_REQUEST,
  VALIDATE_2FA_TOKEN_SUCCESS,
  RESET_VALIDATE_2FA_TOKEN_ERR,
  SET_VALIDATE_USER_ID_2FA,
  SET_VALIDATE_USER_SESSION_2FA,
} from '../constants/actions';
// Types
import type { ThunkAction, Action, Dispatch, GetState } from '../types/redux';
import type { ErrorType } from '../types/error';
import type { Validate2FATokenSuccessType, Create2FASuccessType } from '../types/account/two-factor-auth';
import type { UserType } from '../types/account/user';

export const setValidateUserSession2FA = (sessionId: string) => ({
  type: SET_VALIDATE_USER_SESSION_2FA,
  payload: {
    sessionId,
  },
});

export const setValidateUserId2FA = (userId: string) => ({
  type: SET_VALIDATE_USER_ID_2FA,
  payload: {
    userId,
  },
});

export const resetValidate2FATokenErr = (): Action => ({
  type: RESET_VALIDATE_2FA_TOKEN_ERR,
  payload: null,
});

const validate2FATokenRequest = (): Action => ({
  type: VALIDATE_2FA_TOKEN_REQUEST,
  payload: {},
});

export const validate2FATokenError = (error: string | Error): Action => ({
  type: VALIDATE_2FA_TOKEN_ERROR,
  payload: error,
});

const validate2FATokenSuccess = (data: Validate2FATokenSuccessType): Action => ({
  type: VALIDATE_2FA_TOKEN_SUCCESS,
  payload: data,
});

export const validate2FAToken =
  (totpToken: string, isSetting2FA: boolean = false, user: Record<string, any>): ThunkAction =>
  async (dispatch: Dispatch) => {
    const { sessionId, id } = user;
    dispatch(validate2FATokenRequest());
    let error;
    let result;

    if (isSetting2FA) {
      [error, result] = await zebe(
        postEnableTwoFactor({
          totpToken,
        })
      );
    } else {
      [error, result] = await zebe(
        postTwoFactorValidate({
          totpToken,
          userId: id,
          sessionId,
        })
      );
    }

    if (error) {
      toastError('Invalid Token.\nPlease try again or click Enter backup code.', {
        route: error.route,
        method: error.method,
        code: error.code,
        message: error.message,
      });
      dispatch(validate2FATokenError(error));
      return;
    }

    if (result) {
      const {
        data: { data: resultData },
      } = result;

      if (resultData.isValid) {
        // user is logged in and adding 2fa
        if (isSetting2FA) {
          const backupCodeResult = await get2FABackupCode();
          const { codes } = backupCodeResult.data.data;
          const [userErr, userData] = await zebe(dispatch(fetchUser()));

          if (userErr) {
            console.log('Cannot fetch user.');
          }

          // set backup codes as params because it should only be seen once
          navigate(TWO_FACTOR_AUTH_SUCCESS_ROUTE, {
            backupCodes: codes,
          });
          return userData;
        }

        const [tokenError] = await zebe(localSaveToken(resultData.token));

        if (tokenError) {
          console.log('Could not save JWT token to local storage.');
        }

        setJWTTokenStorage(resultData.token);
        setOAuth2JWTTokenStorage(resultData.token);
        const [userErr, userData] = await zebe<UserType>(dispatch(fetchUser()));

        if (userErr) {
          console.log('Cannot fetch user.');
        }

        dispatch(registerUserFCMToken());
        dispatch(
          validate2FATokenSuccess({
            isValidToken: resultData.isValid,
          })
        );

        // Fetch Wallet
        if (userData?.userWalletId) {
          const [walletErr] = await zebe(dispatch(fetchWallet()));

          if (walletErr) {
            console.log('Cannot fetch wallet.');
          }
        }
        navigate(HOME_ROUTE);
        return userData;
      }

      toastError('Invalid Token.\nPlease try again or click Enter backup code.');
      dispatch(validate2FATokenError(Error('Invalid Token')));
    }
  };

const create2FARequest = (): Action => ({
  type: CREATE_2FA_REQUEST,
  payload: {},
});

const create2FAError = (error: ErrorType): Action => ({
  type: CREATE_2FA_ERROR,
  payload: {
    error,
  },
});

const create2FASuccess = (data: Create2FASuccessType): Action => ({
  type: CREATE_2FA_SUCCESS,
  payload: data,
});

export const createTwoFactorAuth = (): ThunkAction => async (dispatch: Dispatch) => {
  dispatch(create2FARequest());
  const [error, result] = await zebe(postTwoFactorAuth());

  if (error) {
    dispatch(create2FAError(error));
  }

  if (result) {
    const {
      data: { data, token },
    } = result;
    setJWTTokenStorage(token);
    setOAuth2JWTTokenStorage(token);
    dispatch(
      create2FASuccess({
        dataUrl: data.dataUrl,
        totpKey: data.key,
      })
    );
  }
};

const reset2FAState = (): Action => ({
  type: RESET_2FA_AUTH_STATE,
  payload: {},
});

export const disableTwoFactorAuth =
  (totpToken: string): ThunkAction =>
  async (dispatch: Dispatch, getState: GetState) => {
    const state = await getState();
    const {
      account: { data },
    } = state;

    try {
      const response = await postDisableTwoFactor({
        totpToken,
        userId: data.id,
      });

      if (response) {
        const { data: resData, success, message } = response.data;

        if (success) {
          if (resData.isValid) {
            dispatch(fetchUser());
            dispatch(reset2FAState());
            toastSuccess(message);
            navigate(SECURITY_SETTINGS_ROUTE);
          } else {
            toastError('Invalid Token');
            dispatch(validate2FATokenError(Error('Invalid Token')));
          }
        } else {
          toastError('Invalid Token');
          dispatch(validate2FATokenError(Error('Invalid Token')));
        }
      }
    } catch (error) {
      toastError('Invalid Token');
      dispatch(validate2FATokenError(Error('Invalid Token')));
    }
  };

export const validate2FABackupCode =
  (backupCode: string, user: Record<string, any>): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(validate2FATokenRequest());
    const { id, sessionId } = user;
    const payload = {
      backupCode,
      userId: id,
      sessionId,
    };

    try {
      const response = await validate2FABackupCodeAPI(payload);

      if (response) {
        const { data: resData, success, message } = response.data;

        if (success) {
          if (resData.isValid) {
            toastSuccess('Backup Code validated successfully.');
            await localSaveToken(resData.token);
            await setJWTTokenStorage(resData.token);
            await setOAuth2JWTTokenStorage(resData.token);
            dispatch(fetchUser());
            navigate(HOME_ROUTE);
          } else {
            toastError('Invalid Token.\nPlease try again or click Enter 2FA Token instead.');
            dispatch(validate2FATokenError(message));
          }
        } else {
          toastError('Invalid Token.\nPlease try again or click Enter 2FA Token instead.');
          dispatch(validate2FATokenError(message));
        }
      }
    } catch (error) {
      toastError('Invalid Token.\nPlease try again or click Enter 2FA Token instead.');
      dispatch(validate2FATokenError(error));
    }
  };
