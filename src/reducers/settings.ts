/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import {
  FETCH_SETTINGS_SUCCESS,
  FETCH_SETTINGS_ERROR,
  POST_SETTINGS_ERROR,
  POST_SETTINGS_SUCCESS,
  POST_SETTINGS_REQUEST,
  FETCH_CURRENCIES_SUCCESS,
} from '../constants/actions';
import type { Action } from '../types/redux';

export const initialState: Record<string, any> = {
  settings: null,
  settingsLoading: false,
  currenciesLoading: false,
  currencies: [],
};

export const settingsReducer = (state: Record<string, any> = initialState, action: Action): Record<string, any> => {
  switch (action.type) {
    case POST_SETTINGS_REQUEST:
      return { ...state, settingsLoading: true };

    case FETCH_SETTINGS_ERROR:
      return { ...state, error: action.payload?.error, settingsLoading: false };

    case FETCH_SETTINGS_SUCCESS:
    case POST_SETTINGS_SUCCESS:
      return { ...state, settings: action.payload.data, settingsLoading: false };

    case POST_SETTINGS_ERROR:
      return { ...state, settingsLoading: false };

    case FETCH_CURRENCIES_SUCCESS:
      return { ...state, currencies: action.payload.data, currenciesLoading: false };

    default:
      return state;
  }
};
