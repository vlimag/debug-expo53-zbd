/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

// Constants
import { PLAID_ACCOUNTS_FETCHING, PLAID_ACCOUNTS_SET, LOGOUT } from '../constants/actions';

// Types
import type { Action } from '../types/redux';
import type { PlaidRootType } from '../types/plaid/redux';

export const initialState: PlaidRootType = {
  accounts: undefined,
  accountsIsFetching: false,
};

export const plaidReducer = (state: Record<string, any> = initialState, action: Action): Record<string, any> => {
  switch (action.type) {
    case PLAID_ACCOUNTS_FETCHING:
      return { ...state, plaidAccountsIsFetching: action.payload };
    case PLAID_ACCOUNTS_SET:
      return { ...state, accounts: action.payload, accountsIsFetching: false };
    case LOGOUT:
      return { ...initialState };
    default:
      return state;
  }
};
