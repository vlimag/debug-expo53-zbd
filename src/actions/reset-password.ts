import { RESET_PASSWORD_ERROR, RESET_PASSWORD_REQUEST, RESET_PASSWORD_SUCCESS } from '../constants/actions';
import { zebe } from '../utils/zebe';
import { postResetPassword } from '../services/api';
import type { Action, ThunkAction, Dispatch } from '../types/redux';
import type { ErrorType } from '../types/error';
import { toastError } from '../utils/toast';

const resetPasswordError = (error: ErrorType): Action => ({
  type: RESET_PASSWORD_ERROR,
  payload: {
    error,
  },
});

const resetPasswordRequest = (): Action => ({
  type: RESET_PASSWORD_REQUEST,
  payload: {},
});

const resetPasswordSuccess = (): Action => ({
  type: RESET_PASSWORD_SUCCESS,
  payload: {},
});

export const sendResetPasswordLink =
  (email: string): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(resetPasswordRequest());
    const [err, result] = await zebe(postResetPassword(email.trim()));

    if (err) {
      dispatch(resetPasswordError(err));
      toastError('There was an error sending the email. Please try again.', {
        route: err.route,
        method: err.method,
        code: err.code,
        message: err.message,
      });
    }

    if (result) {
      dispatch(resetPasswordSuccess());
    }

    return null;
  };
