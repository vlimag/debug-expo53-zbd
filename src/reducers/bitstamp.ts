/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import {
  LOGOUT,
  RESET_BITSTAMP_DATA,
  TOP_UP_BITSTAMP_ACCOUNT_REQUEST,
  TOP_UP_BITSTAMP_ACCOUNT_ERROR,
  FETCH_BITSTAMP_USER_REQUEST,
  FETCH_BITSTAMP_USER_SUCCESS, // FETCH_BITSTAMP_USER_ERROR,
} from '../constants/actions';
import type { Action } from '../types/redux';
import type { BitstampRootType } from '../types/bitstamp';

export const initialState = {
  isFetching: false,
  error: null,
  user: null,
};

export const bitstampReducer = (state: BitstampRootType = initialState, action: Action): BitstampRootType => {
  switch (action.type) {
    case RESET_BITSTAMP_DATA:
      return { ...initialState };

    case TOP_UP_BITSTAMP_ACCOUNT_REQUEST:
    case FETCH_BITSTAMP_USER_REQUEST:
      return { ...state, isFetching: true, error: {} };

    case TOP_UP_BITSTAMP_ACCOUNT_ERROR:
      // case FETCH_BITSTAMP_USER_ERROR: // we just logout the user if we cant fetch bitstamp
      return { ...state, isFetching: false, error: action.payload };

    case FETCH_BITSTAMP_USER_SUCCESS:
      return { ...state, isFetching: false, error: {}, user: action.payload };

    case LOGOUT: {
      const newState = { ...initialState };
      return newState;
    }

    default:
      return state;
  }
};
