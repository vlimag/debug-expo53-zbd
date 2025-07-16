/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import {
  LOGOUT,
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
import type { Action } from '../types/redux';
import type { IdVerificationRootType } from '../types/id-verification/id-verification';

export const initialState: IdVerificationRootType = {
  isFetching: false,
  error: null,
  provider: null,
  status: null,
  localIsProcessing: false,
  hitMaxAttempts: false,
};

export const idVerificationReducer = (
  state: IdVerificationRootType = initialState,
  action: Action
): IdVerificationRootType => {
  switch (action.type) {
    case FETCH_ID_VERIFICATION_STATUS_REQUEST:
    case FETCH_ID_VERIFICATION_PROVIDER_REQUEST:
    case SET_ID_VERIFICATION_PASSBASS_PROCESSING_REQUEST:
    case GET_ONFIDO_TOKEN_REQUEST:
      return { ...state, isFetching: true, error: {} };

    case FETCH_ID_VERIFICATION_PROVIDER_ERROR:
    case FETCH_ID_VERIFICATION_STATUS_ERROR:
    case SET_ID_VERIFICATION_PASSBASS_PROCESSING_ERROR:
    case GET_ONFIDO_TOKEN_ERROR:
      return { ...state, isFetching: false, error: action.payload };

    case SET_ID_VERIFICATION_MAX_ATTEMPTS:
      return { ...state, hitMaxAttempts: true };

    case GET_ONFIDO_TOKEN_SUCCESS:
      return { ...state, isFetching: false };

    case FETCH_ID_VERIFICATION_PROVIDER_SUCCESS:
      return { ...state, isFetching: false, error: {}, provider: action.payload.provider };

    case SET_LOCAL_IS_PROCESSING_ID_VERIFICATION:
      return { ...state, localIsProcessing: true };

    case FETCH_ID_VERIFICATION_STATUS_SUCCESS:
    case SET_ID_VERIFICATION_PASSBASS_PROCESSING_SUCCESS:
      return { ...state, isFetching: false, error: {}, status: action.payload.status };

    case LOGOUT: {
      const newState = { ...initialState };
      return newState;
    }

    default:
      return state;
  }
};
