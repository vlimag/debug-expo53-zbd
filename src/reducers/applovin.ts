/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// Constants
import {
  APPLOVIN_ALLOWANCE_STATUS,
  APPLOVIN_ALLOWANCE_FETCHING,
  APPLOVIN_COUNT_INCREMENT,
  SET_APPLOVIN_COUNTRY,
  LOGOUT,
} from '../constants/actions';
// Types
import type { Action } from '../types/redux';

export const initialState: Record<string, any> = {
  countryAllowed: undefined,
  payoutsToday: undefined,
  payoutsTodayToIp: undefined,
  allowanceIsFetching: false,
  appLovinCountry: undefined,
  payoutAmount: 0,
  lastFetchTimestamp: undefined,
};

export const applovinReducer = (state: Record<string, any> = initialState, action: Action): Record<string, any> => {
  switch (action.type) {
    case APPLOVIN_ALLOWANCE_STATUS:
      if (action.payload.payoutAmount) state.lastFetchTimestamp = new Date().getTime();
      return { ...state, ...action.payload };

    case APPLOVIN_ALLOWANCE_FETCHING:
      return { ...state, allowanceIsFetching: action.payload };

    case APPLOVIN_COUNT_INCREMENT:
      return {
        ...state,
        payoutsToday: (state.payoutsToday || 0) + 1,
        payoutsTodayToIp: (state.payoutsTodayToIp || 0) + 1,
      };

    case SET_APPLOVIN_COUNTRY:
      return { ...state, appLovinCountry: action.payload.country };

    case LOGOUT: {
      return { ...initialState };
    }

    default:
      return state;
  }
};
