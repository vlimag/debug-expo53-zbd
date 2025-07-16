/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// Actions
import { DEC_NUMBER_OF_ERRORS, INC_NUMBER_OF_ERRORS, SET_HAS_INTERNET } from '../constants/actions';

// Types
import type { Action } from '../types/redux';
import { NetworManagerRootType } from '../types/network-manager';

export const initialState: NetworManagerRootType = {
  hasInternet: null,
  loading: true,
  numberOfErrors: 0,
};

export const networkManagerReducer = (
  state: NetworManagerRootType = initialState,
  action: Action
): NetworManagerRootType => {
  switch (action.type) {
    case SET_HAS_INTERNET:
      return { ...state, hasInternet: action.payload.hasInternet, loading: false };

    case INC_NUMBER_OF_ERRORS:
      return { ...state, numberOfErrors: state.numberOfErrors + 1 };

    case DEC_NUMBER_OF_ERRORS:
      return {
        ...state,
        numberOfErrors: action.payload.reset ? 0 : state.numberOfErrors > 0 ? state.numberOfErrors - 1 : 0,
      };

    default:
      return state;
  }
};
