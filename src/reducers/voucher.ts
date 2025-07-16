/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import {
  LOGOUT,
  CREATE_VOUCHER_REQUEST,
  CREATE_VOUCHER_SUCCESS,
  CREATE_VOUCHER_ERROR,
  REDEEM_VOUCHER_REQUEST,
  REDEEM_VOUCHER_SUCCESS,
  REDEEM_VOUCHER_ERROR,
  FETCH_VOUCHERS_REQUEST,
  FETCH_VOUCHERS_ERROR,
  FETCH_VOUCHERS_SUCCESS,
  FETCH_VOUCHER_REQUEST,
  FETCH_VOUCHER_ERROR,
  FETCH_VOUCHER_SUCCESS,
  FETCH_VOUCHER_TRANSACTIONS_ERROR,
  FETCH_VOUCHER_TRANSACTIONS_REQUEST,
  FETCH_VOUCHER_TRANSACTIONS_SUCCESS,
} from '../constants/actions';
import type { Action } from '../types/redux';

export const initialState = {
  isFetchingSingle: false,
  isFetching: false,
  redeemed: [],
  error: null,
  created: [],
  voucherTxs: [],
  single: {},
};

export const voucherReducer = (state: Record<string, any> = initialState, action: Action): Record<string, any> => {
  switch (action.type) {
    // Requests
    case CREATE_VOUCHER_REQUEST:
    case REDEEM_VOUCHER_REQUEST:
    case FETCH_VOUCHERS_REQUEST:
    case FETCH_VOUCHER_TRANSACTIONS_REQUEST:
      return { ...state, isFetching: true, error: {} };

    case FETCH_VOUCHER_REQUEST:
      return { ...state, isFetchingSingle: true, error: {} };

    case CREATE_VOUCHER_ERROR:
    case REDEEM_VOUCHER_ERROR:
    case FETCH_VOUCHERS_ERROR:
    case FETCH_VOUCHER_TRANSACTIONS_ERROR:
      return { ...state, isFetching: false, error: action.payload };

    case FETCH_VOUCHER_ERROR:
      return { ...state, isFetchingSingle: false, error: action.payload };

    case FETCH_VOUCHER_TRANSACTIONS_SUCCESS: {
      return { ...state, isFetching: false, voucherTxs: action.payload };
    }

    case FETCH_VOUCHERS_SUCCESS: {
      return { ...state, isFetching: false, created: action.payload.created, redeemed: action.payload.redeemed };
    }

    case FETCH_VOUCHER_SUCCESS:
      return { ...state, isFetchingSingle: false, single: action.payload };

    case REDEEM_VOUCHER_SUCCESS:
    case CREATE_VOUCHER_SUCCESS:
      return { ...state, isFetching: false };

    case LOGOUT: {
      const newState = { ...initialState };
      return newState;
    }

    default:
      return state;
  }
};
