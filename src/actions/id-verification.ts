/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Developer Dashboard can not be copied and/or distributed
 * without the express permission of Zebedee, Inc. and its affiliates.
 */

// Services
import {
  getIdVerificationOnfidoToken,
  getIdVerificationProvider,
  getIdVerificationStatus,
  postOnfidoWorkflowRunID,
  postIdVerificationPassbaseProcessing,
} from '../services/api';
import CacheService from '../services/cache';

// Constants
import {
  FETCH_ID_VERIFICATION_PROVIDER_ERROR,
  FETCH_ID_VERIFICATION_PROVIDER_REQUEST,
  FETCH_ID_VERIFICATION_PROVIDER_SUCCESS,
  FETCH_ID_VERIFICATION_STATUS_ERROR,
  FETCH_ID_VERIFICATION_STATUS_REQUEST,
  FETCH_ID_VERIFICATION_STATUS_SUCCESS,
  SET_ID_VERIFICATION_PASSBASS_PROCESSING_ERROR,
  SET_ID_VERIFICATION_PASSBASS_PROCESSING_REQUEST,
  SET_ID_VERIFICATION_PASSBASS_PROCESSING_SUCCESS,
  GET_ONFIDO_TOKEN_ERROR,
  GET_ONFIDO_TOKEN_REQUEST,
  GET_ONFIDO_TOKEN_SUCCESS,
  SET_LOCAL_IS_PROCESSING_ID_VERIFICATION,
  SET_ID_VERIFICATION_MAX_ATTEMPTS,
} from '../constants/actions';
import { USER_VERIFICATION_STATUS_PROCESSING, VerificationState } from '../constants/id-verification';
import { ID_VERIFICATION_CACHE_KEY } from '../constants/cache';

// Types
import type { Action, ThunkAction, Dispatch } from '../types/redux';
import type { ErrorType } from '../types/error';

// Actions
import { fetchUser } from './user';

// Utils
import { zebe } from '../utils/zebe';

const fetchIdVerificationProviderError = (error: ErrorType): Action => ({
  type: FETCH_ID_VERIFICATION_PROVIDER_ERROR,
  payload: {
    error,
  },
});

const fetchIdVerificationProviderRequest = (): Action => ({
  type: FETCH_ID_VERIFICATION_PROVIDER_REQUEST,
  payload: {},
});

const fetchIdVerificationProviderSuccess = (data): Action => ({
  type: FETCH_ID_VERIFICATION_PROVIDER_SUCCESS,
  payload: data,
});

export const setIdVerificationHitMaxAttempts = (): Action => ({
  type: SET_ID_VERIFICATION_MAX_ATTEMPTS,
});

export const fetchIdVerificationProvider = (): ThunkAction => async (dispatch: Dispatch) => {
  dispatch(fetchIdVerificationProviderRequest());
  const [err, result] = await zebe(getIdVerificationProvider());

  if (err) {
    dispatch(fetchIdVerificationProviderError(err));
    return err;
  }

  if (result) {
    const {
      data: { provider },
    } = result;
    dispatch(
      fetchIdVerificationProviderSuccess({
        provider,
      })
    );
    return provider;
  }

  return null;
};

export const fetchIdVerificationStatusError = (error?: ErrorType): Action => ({
  type: FETCH_ID_VERIFICATION_STATUS_ERROR,
  payload: {
    error,
  },
});

const fetchIdVerificationStatusRequest = (): Action => ({
  type: FETCH_ID_VERIFICATION_STATUS_REQUEST,
  payload: {},
});

const fetchIdVerificationStatusSuccess = (data): Action => ({
  type: FETCH_ID_VERIFICATION_STATUS_SUCCESS,
  payload: data,
});

export const setLocalIsProcessing = (): Action => ({
  type: SET_LOCAL_IS_PROCESSING_ID_VERIFICATION,
  payload: {},
});

export const fetchIdVerificationStatus = (): ThunkAction => async (dispatch: Dispatch) => {
  dispatch(fetchIdVerificationStatusRequest());

  const idVerificationDataOnCache = await CacheService.getValue(ID_VERIFICATION_CACHE_KEY);

  if (idVerificationDataOnCache === VerificationState.Approved) {
    dispatch(fetchIdVerificationStatusSuccess({ status: VerificationState.Approved }));
    return VerificationState.Approved;
  }

  const [err, result] = await zebe(getIdVerificationStatus());

  if (err) {
    dispatch(fetchIdVerificationStatusError(err));
    return err;
  }

  if (result) {
    const {
      data: { status },
    } = result;

    if (status === VerificationState.Approved) CacheService.setValue(ID_VERIFICATION_CACHE_KEY, status);

    dispatch(
      fetchIdVerificationStatusSuccess({
        status,
      })
    );
    return status;
  }

  return null;
};

const setIdVerificationPassbaseProcessingError = (error: ErrorType): Action => ({
  type: SET_ID_VERIFICATION_PASSBASS_PROCESSING_ERROR,
  payload: {
    error,
  },
});

const setIdVerificationPassbaseProcessingRequest = (): Action => ({
  type: SET_ID_VERIFICATION_PASSBASS_PROCESSING_REQUEST,
  payload: {},
});

const setIdVerificationPassbaseProcessingSuccess = (data): Action => ({
  type: SET_ID_VERIFICATION_PASSBASS_PROCESSING_SUCCESS,
  payload: data,
});

export const setIdVerificationPassbaseProcessing =
  (authKey: string): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(setIdVerificationPassbaseProcessingRequest());
    const [err] = await zebe(
      postIdVerificationPassbaseProcessing({
        authKey,
      })
    );

    if (err && err.message) {
      dispatch(setIdVerificationPassbaseProcessingError(err));
      return err;
    }

    dispatch(
      setIdVerificationPassbaseProcessingSuccess({
        status: USER_VERIFICATION_STATUS_PROCESSING,
      })
    );
    dispatch(fetchIdVerificationStatus());
    dispatch(fetchUser());
    return true;
  };

const getOnfidoTokenError = (error: ErrorType): Action => ({
  type: GET_ONFIDO_TOKEN_ERROR,
  payload: {
    error,
  },
});

const getOnfidoTokenRequest = (): Action => ({
  type: GET_ONFIDO_TOKEN_REQUEST,
  payload: {},
});

const getOnfidoTokenSuccess = (): Action => ({
  type: GET_ONFIDO_TOKEN_SUCCESS,
  payload: {},
});

export const getOnfidoToken = (): ThunkAction => async (dispatch: Dispatch) => {
  try {
    dispatch(getOnfidoTokenRequest());
    const [err, result] = await zebe(getIdVerificationOnfidoToken());
    if (err) throw new Error(err.message || '');

    if (result) {
      dispatch(getOnfidoTokenSuccess());
      return result.data;
    }
  } catch (err) {
    dispatch(getOnfidoTokenError({ errorString: err.message }));
    console.log('Error trying to get onfido token:', err);
  }
};

export const getOnfidoRunID = (): ThunkAction => async (dispatch: Dispatch) => {
  try {
    dispatch(fetchIdVerificationStatusRequest());
    const [err, result] = await zebe(postOnfidoWorkflowRunID());
    if (err) throw new Error('');
    if (result) return result.data?.workflowRunId;
  } catch (err) {
    dispatch(fetchIdVerificationStatusError());
    console.log('Error trying to get onfido workflow run id:', err);
  }
};
