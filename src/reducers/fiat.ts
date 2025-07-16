/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { LOGOUT, FETCH_BTCUSD_ERROR, FETCH_BTCUSD_REQUEST, FETCH_BTCUSD_SUCCESS } from '../constants/actions';
import type { Action } from '../types/redux';
import type { FiatRootType } from '../types/fiat';

export const initialState: FiatRootType = {
  isFetching: false,
  error: {},
  data: {
    price: '',
    timestamp: '',
  },
};

export const fiatReducer = (state: FiatRootType = initialState, action: Action): FiatRootType => {
  switch (action.type) {
    case FETCH_BTCUSD_REQUEST:
      return { ...state, isFetching: true, error: {} };

    case FETCH_BTCUSD_ERROR:
      return { ...state, isFetching: false, error: action.payload };

    case FETCH_BTCUSD_SUCCESS:
      return {
        ...state,
        isFetching: false,
        error: {},
        data: {
          price: action.payload.btcUsdPrice,
          timestamp: action.payload.btcUsdTimestamp,
        },
      };

    case LOGOUT: {
      const newState = { ...initialState };
      return newState;
    }

    default:
      return state;
  }
};
