/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import uniqBy from 'lodash.uniqby';
import {
  LOGOUT,
  FETCH_WALLET_ERROR,
  PAY_INVOICE_SUCCESS,
  FETCH_WALLET_SUCCESS,
  FETCH_WALLET_REQUEST,
  CREATE_INVOICE_ERROR,
  CREATE_INVOICE_REQUEST,
  CREATE_INVOICE_SUCCESS,
  REVOKE_VOUCHER_REQUEST,
  FETCH_TRANSACTIONS_ERROR,
  FETCH_TRANSACTIONS_SUCCESS,
  FETCH_CURRENT_LIMITS_ERROR,
  FETCH_TRANSACTIONS_REQUEST,
  CREATE_LNURL_INVOICE_ERROR,
  FETCH_CURRENT_LIMITS_REQUEST,
  FETCH_CURRENT_LIMITS_SUCCESS,
  FETCH_MORE_TRANSACTIONS_SUCCESS,
  FETCH_MORE_TRANSACTIONS_REQUEST,
  FETCH_MORE_TRANSACTIONS_ERROR,
  FETCH_BTS_TOP_UP_TXS_REQ,
  FETCH_BTS_TOP_UP_TXS_SUCCESS,
  FETCH_BTS_TOP_UP_TXS_ERROR,
} from '../constants/actions';
import type { Action } from '../types/redux';
import type { WalletRootType } from '../types/wallet/wallet';
// Initial state for Reducer
export const initialState = {
  error: {},
  isFetching: false,
  isFetchingLimits: false,
  isTransactionsFetching: false,
  data: {
    transactions: [],
    btsTransactions: [],
  },
  limits: {},
};
// Reducer switch on actions
export const walletReducer = (state: WalletRootType = initialState, action: Action): WalletRootType => {
  switch (action.type) {
    // Requests
    case FETCH_WALLET_REQUEST:
    case CREATE_INVOICE_REQUEST:
    case REVOKE_VOUCHER_REQUEST:
      return { ...state, isFetching: true, error: {} };

    // Limits Request
    case FETCH_CURRENT_LIMITS_REQUEST:
      return { ...state, isFetchingLimits: true, error: {} };

    // Transactions Request
    case FETCH_TRANSACTIONS_REQUEST:
    case FETCH_MORE_TRANSACTIONS_REQUEST:
    case FETCH_BTS_TOP_UP_TXS_REQ:
      return { ...state, isTransactionsFetching: true, error: {} };

    // Errors
    case FETCH_WALLET_ERROR:
    case CREATE_INVOICE_ERROR:
      return { ...state, isFetching: false, error: action.payload };

    // LNURL Invoice Error
    case CREATE_LNURL_INVOICE_ERROR:
      return { ...state, isFetching: false };

    // Limits Error
    case FETCH_CURRENT_LIMITS_ERROR:
      return { ...state, isFetchingLimits: false, error: action.payload };

    // Transactions Error
    case FETCH_TRANSACTIONS_ERROR:
    case FETCH_MORE_TRANSACTIONS_ERROR:
    case FETCH_BTS_TOP_UP_TXS_ERROR:
      return { ...state, isTransactionsFetching: false, error: action.payload };

    // Success
    case FETCH_WALLET_SUCCESS: {
      return { ...state, error: {}, isFetching: false, data: { ...state.data, ...action.payload } };
    }

    case FETCH_TRANSACTIONS_SUCCESS: {
      return {
        ...state,
        isTransactionsFetching: false,
        error: {},
        data: {
          ...state.data,
          transactions: action.payload.results,
          txTotal: action.payload.txTotal,
          currency: action.payload.currency,
        },
      };
    }

    case FETCH_BTS_TOP_UP_TXS_SUCCESS: {
      return {
        ...state,
        isTransactionsFetching: false,
        error: {},
        data: { ...state.data, btsTransactions: action.payload.results },
      };
    }

    // Limits Success
    case FETCH_CURRENT_LIMITS_SUCCESS: {
      return { ...state, error: {}, limits: action.payload, isFetchingLimits: false };
    }

    case FETCH_MORE_TRANSACTIONS_SUCCESS: {
      const newTxState = uniqBy([...state.data.transactions, ...action.payload.results], 'id');
      return {
        ...state,
        isTransactionsFetching: false,
        error: {},
        data: { ...state.data, transactions: newTxState, txTotal: action.payload.txTotal },
      };
    }

    // Pay Invoice
    case PAY_INVOICE_SUCCESS:
      return {
        ...state,
        isFetching: false,
        data: {
          ...state.data,
          // Latency Compensation
          // Adding the recently created Payment Transaction so client list updates immediately
          transactions: [{ ...action.payload }, ...state.data.transactions],
        },
      };

    // Create Invoice
    case CREATE_INVOICE_SUCCESS: {
      return {
        ...state,
        isFetching: false,
        data: {
          ...state.data,
          // Latency Compensation
          // Adding the recently created Transaction so client list updates immediately
          // transactions: [{ ...action.payload }, ...state.data.transactions],
          transactions: [...state.data.transactions],
        },
      };
    }

    case LOGOUT: {
      const newState = { ...initialState };
      return newState;
    }

    default:
      return state;
  }
};
