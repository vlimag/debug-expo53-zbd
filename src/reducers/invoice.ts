/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import {
  LOGOUT,
  PROBE_INVOICE_ERROR,
  PROBE_INVOICE_SUCCESS,
  PROBE_INVOICE_REQUEST,
  DECODE_INVOICE_ERROR,
  DECODE_INVOICE_SUCCESS,
  DECODE_INVOICE_REQUEST,
  PAY_INVOICE_REQUEST,
  PAY_INVOICE_SUCCESS,
  PAY_INVOICE_ERROR,
} from '../constants/actions';
import type { Action } from '../types/redux';
import type { InvoiceRootType } from '../types/wallet/invoice';

export const initialState: InvoiceRootType = {
  isDecoding: false,
  isFetching: false,
  isProbing: false,
  isPaying: false,
  decode: {},
  probe: {},
  error: {},
};

export const invoiceReducer = (state: InvoiceRootType = initialState, action: Action): InvoiceRootType => {
  switch (action.type) {
    // Probing
    case PROBE_INVOICE_REQUEST:
      return { ...state, isProbing: true, error: {} };

    case PROBE_INVOICE_ERROR:
      return { ...state, isProbing: false, error: action.payload };

    case PROBE_INVOICE_SUCCESS:
      return { ...state, isProbing: false, error: {}, probe: action.payload };

    // Decode
    case DECODE_INVOICE_REQUEST:
      return { ...state, isFetching: true, isProbing: false, probe: {}, error: {} };

    case DECODE_INVOICE_ERROR:
      return { ...state, isFetching: false, error: action.payload };

    case DECODE_INVOICE_SUCCESS:
      return { ...state, isFetching: false, error: {}, decode: action.payload };

    case PAY_INVOICE_REQUEST:
      return { ...state, isPaying: true, isProbing: false, error: {} };

    case PAY_INVOICE_SUCCESS:
      return { ...state, probe: {}, isPaying: false, isProbing: false };

    case PAY_INVOICE_ERROR:
      return { ...state, isPaying: false, isProbing: false, error: action.payload };

    case LOGOUT: {
      const newState = { ...initialState };
      return newState;
    }

    default:
      return state;
  }
};
