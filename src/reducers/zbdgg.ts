/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import {
  LOGOUT,
  FETCH_USER_STATIC_CHARGE_ERROR,
  FETCH_USER_STATIC_CHARGE_REQUEST,
  FETCH_USER_STATIC_CHARGE_SUCCESS,
  PATCH_USER_STATIC_CHARGE_ERROR,
  PATCH_USER_STATIC_CHARGE_REQUEST,
  PATCH_USER_STATIC_CHARGE_SUCCESS,
  FETCH_USER_STATIC_CHARGE_STREAM_ERROR,
  FETCH_USER_STATIC_CHARGE_STREAM_REQUEST,
  FETCH_USER_STATIC_CHARGE_STREAM_SUCCESS,
} from '../constants/actions';
import type { Action } from '../types/redux';

export const initialState: Record<string, any> = {
  data: {},
  error: {},
  stream: {
    txTotal: 0,
    results: [],
  },
  isFetching: false,
  isFetchingStream: false,
};

export const zbdggReducer = (state: Record<string, any> = initialState, action: Action): Record<string, any> => {
  switch (action.type) {
    case FETCH_USER_STATIC_CHARGE_REQUEST:
      return { ...state, error: {}, isFetching: true };

    case FETCH_USER_STATIC_CHARGE_ERROR:
      return { ...state, isFetching: false, error: action.payload };

    case FETCH_USER_STATIC_CHARGE_SUCCESS:
      return { ...state, error: {}, isFetching: false, data: action.payload };

    case PATCH_USER_STATIC_CHARGE_REQUEST:
      return { ...state, error: {} };

    case PATCH_USER_STATIC_CHARGE_ERROR:
      return { ...state, error: action.payload };

    case PATCH_USER_STATIC_CHARGE_SUCCESS:
      return { ...state, error: {}, data: action.payload };

    case FETCH_USER_STATIC_CHARGE_STREAM_REQUEST:
      return { ...state, error: {}, isFetchingStream: true };

    case FETCH_USER_STATIC_CHARGE_STREAM_ERROR:
      return { ...state, error: action.payload, isFetchingStream: false };

    case FETCH_USER_STATIC_CHARGE_STREAM_SUCCESS:
      return { ...state, error: {}, stream: action.payload, isFetchingStream: false };

    case LOGOUT: {
      const newState = { ...initialState };
      return newState;
    }

    default:
      return state;
  }
};
