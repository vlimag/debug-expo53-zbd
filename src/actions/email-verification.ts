// Utils
import { zebe } from '../utils/zebe';
import { navigate } from '../router/navigation-service';
import { toastSuccess, toastError } from '../utils/toast';

// Services
import { newRelicLog } from '../services/new-relic';
import { postValidateEmailVerification, postSendEmailVerification } from '../services/api';

// Actions
import { fetchUser } from './user';

// Selectors
import { selectUserEmail } from '../selectors/account';

// Constants
import {
  VALIDATE_EMAIL_VERIFICATION_ERROR,
  VALIDATE_EMAIL_VERIFICATION_REQUEST,
  SEND_EMAIL_VERIFICATION_ERROR,
  SEND_EMAIL_VERIFICATION_REQUEST,
  SEND_EMAIL_VERIFICATION_SUCCESS,
} from '../constants/actions';
import { ONBOARDING_ROUTE } from '../constants/routes';

// Types
import type { ErrorType } from '../types/error';
import type { Action, ThunkAction, Dispatch, GetState } from '../types/redux';
import { shouldApplyE2EMocksWithEmail } from '../utils/e2e-tests';

const validateEmailVerificationErr = (error: ErrorType): Action => ({
  type: VALIDATE_EMAIL_VERIFICATION_ERROR,
  payload: {
    error,
  },
});

const validateEmailVerificationReq = (): Action => ({
  type: VALIDATE_EMAIL_VERIFICATION_REQUEST,
  payload: {},
});

export const validateEmailVerification =
  (emailVerificationCode: string, callback?: (success: boolean) => void): ThunkAction =>
  async (dispatch: Dispatch, getState: GetState) => {
    const email = selectUserEmail(getState());
    dispatch(validateEmailVerificationReq());
    const [err, result] = await zebe(
      postValidateEmailVerification({
        emailVerificationCode,
      })
    );

    const e2eTestUser = shouldApplyE2EMocksWithEmail({ email });
    if (e2eTestUser)
      newRelicLog({
        eventName: 'app_e2e_user_log_validate_email',
        message: 'E2E User Log - retrieving visitor id to whitelist',
      });

    if (result || e2eTestUser) {
      const { data } = result || {};
      toastSuccess('Email verified successfully.');
      dispatch(fetchUser({ e2eTestUser }));
      callback && callback(true);
      navigate(ONBOARDING_ROUTE);
      return data.data;
    }

    if (err) {
      dispatch(validateEmailVerificationErr(err));
      toastError('We were unable to verify your email. \n Please try again!', {
        route: err.route,
        method: err.method,
        code: err.code,
        message: err.message,
      });
    }

    callback && callback(false);
    return null;
  };

const sendEmailVerificationErr = (error: ErrorType): Action => ({
  type: SEND_EMAIL_VERIFICATION_ERROR,
  payload: {
    error,
  },
});

const sendEmailVerificationReq = (): Action => ({
  type: SEND_EMAIL_VERIFICATION_REQUEST,
  payload: {},
});

const sendEmailVerificationSuc = (data?: Record<string, any>): Action => ({
  type: SEND_EMAIL_VERIFICATION_SUCCESS,
  payload: data,
});

export const sendEmailVerification = (): ThunkAction => async (dispatch: Dispatch) => {
  dispatch(sendEmailVerificationReq());
  const [err, result] = await zebe(postSendEmailVerification());

  if (err) {
    dispatch(sendEmailVerificationErr(err));
    toastError('We were unable to send your email. Please try again!', {
      route: err.route,
      method: err.method,
      code: err.code,
      message: err.message,
    });
  }

  if (result) {
    dispatch(sendEmailVerificationSuc());
    toastSuccess('An email has been sent to you with the new code.');
    return true;
  }

  return null;
};
