/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import {
  FETCH_PARTNERS_ERROR,
  FETCH_PARTNERS_REQUEST,
  FETCH_PARTNERS_SUCCESS,
  LINK_USER_ADDRESS_ERROR,
  LINK_USER_ADDRESS_REQUEST,
  LINK_USER_ADDRESS_SUCCESS,
  UNLINK_USER_ADDRESS_ERROR,
  UNLINK_USER_ADDRESS_REQUEST,
  UNLINK_USER_ADDRESS_SUCCESS,
  FETCH_USER_LN_ADDRESS_ERROR,
  FETCH_USER_LN_ADDRESS_REQUEST,
  FETCH_USER_LN_ADDRESS_SUCCESS,
  FETCH_HUBSPOT_LINKED_ACCOUNTS_SUCCESS,
  FETCH_HUBSPOT_LIGHTNING_PROVIDERS_SUCCESS,
  LOGOUT,
} from '../constants/actions';
import type { Action } from '../types/redux';
import type { AccountLinkingRootType } from '../types/account-linking';
// TODO - Once we have relevant users migrated to new version (with hubspot integration)
// We should deprecate old requests / reducers
export const initialState: AccountLinkingRootType = {
  isTransfering: false,
  supportedAccounts: [],
  userLinkedAddresses: [],
  isLinkingAccount: false,
  isUnlinkingAccount: false,
  isFetchingPartners: false,
  isFetchingLNAddresses: false,
  suggestedPartnersTable: [],
  lightningProvidersTable: [],
};

export const linkedAccountsReducer = (
  state: AccountLinkingRootType = initialState,
  action: Action
): AccountLinkingRootType => {
  switch (action.type) {
    case FETCH_USER_LN_ADDRESS_ERROR: {
      return { ...state, isFetchingLNAddresses: false };
    }

    case FETCH_USER_LN_ADDRESS_REQUEST: {
      return { ...state, isFetchingLNAddresses: true };
    }

    case FETCH_USER_LN_ADDRESS_SUCCESS: {
      return { ...state, isFetchingLNAddresses: false, userLinkedAddresses: action.payload };
    }

    case FETCH_HUBSPOT_LINKED_ACCOUNTS_SUCCESS: {
      return { ...state, suggestedPartnersTable: action.payload };
    }

    case FETCH_HUBSPOT_LIGHTNING_PROVIDERS_SUCCESS: {
      return { ...state, lightningProvidersTable: action.payload };
    }

    case FETCH_PARTNERS_ERROR: {
      return { ...state, isFetchingPartners: false, supportedAccounts: [] };
    }

    case FETCH_PARTNERS_REQUEST: {
      return { ...state, isFetchingPartners: true };
    }

    case FETCH_PARTNERS_SUCCESS: {
      return { ...state, isFetchingPartners: false, supportedAccounts: action.payload };
    }

    case LINK_USER_ADDRESS_ERROR: {
      return { ...state, isLinkingAccount: false };
    }

    case LINK_USER_ADDRESS_REQUEST: {
      return { ...state, isLinkingAccount: true };
    }

    case LINK_USER_ADDRESS_SUCCESS: {
      return { ...state, isLinkingAccount: false };
    }

    case UNLINK_USER_ADDRESS_ERROR: {
      return { ...state, isUnlinkingAccount: false };
    }

    case UNLINK_USER_ADDRESS_REQUEST: {
      return { ...state, isUnlinkingAccount: true };
    }

    case UNLINK_USER_ADDRESS_SUCCESS: {
      return { ...state, isUnlinkingAccount: false };
    }

    case LOGOUT: {
      return { ...initialState };
    }

    default:
      return state;
  }
};
