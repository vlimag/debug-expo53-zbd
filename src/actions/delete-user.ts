/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { DELETE_USER_ERROR, DELETE_USER_REQUEST, DELETE_USER_SUCCESS } from '../constants/actions';
import { deleteUser as apiDeleteUser } from '../services/api';
import { toastError, toastSuccess } from '../utils/toast';
import { zebe } from '../utils/zebe';
import { fetchUser } from './user';
import type { Action, Dispatch, ThunkAction, GetState } from '../types/redux';
import type { ErrorType } from '../types/error';
import { setHasUserRequestedDeletion } from '../utils/user';

const deleteUserError = (error: ErrorType): Action => ({
  type: DELETE_USER_ERROR,
  payload: {
    error,
  },
});

const deleteUserRequest = (): Action => ({
  type: DELETE_USER_REQUEST,
  payload: {},
});

const deleteUserSuccess = (payload): Action => ({
  type: DELETE_USER_SUCCESS,
  payload,
});

export const deleteUser = (): ThunkAction => async (dispatch: Dispatch, getState: GetState) => {
  dispatch(deleteUserRequest());
  const {
    account: { hasUserRequestedDeletion },
  } = getState();
  const [error, result] = await zebe(apiDeleteUser());
  const userData = await dispatch(fetchUser());

  if (error) {
    dispatch(deleteUserError(error));
    toastError('There was an error. Please try again.', {
      route: error.route,
      method: error.method,
      code: error.code,
      message: error.message,
    });
  }

  const newData = !Array.isArray(hasUserRequestedDeletion) ? [] : hasUserRequestedDeletion;

  if (result) {
    const newState = [...newData, userData.id];
    setHasUserRequestedDeletion(newState);
    dispatch(deleteUserSuccess(newState));
    toastSuccess(
      'Your account deletion request has been successfully sent. ZBD Support will be in touch with next steps.'
    );
  }
};
