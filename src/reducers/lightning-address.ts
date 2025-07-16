/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import uniqBy from 'lodash.uniqby';
import {
  LOGOUT,
  SELECT_LIGHTNING_ADDRESS,
  FETCH_LIGHTNING_ADDRESS_ERROR,
  FETCH_LIGHTNING_ADDRESS_REQUEST,
  FETCH_LIGHTNING_ADDRESS_SUCCESS,
  CLEAR_SEARCHED_LIGHTNING_ADDRESS,
  REMOVE_SELECTED_LIGHTNING_ADDRESS,
  CLEAR_LIGHTNING_ADDRESS_SELECTION,
} from '../constants/actions';
import type { Action } from '../types/redux';
import type { LightningAddressRootType } from '../types/lightning-address';

export const initialState: LightningAddressRootType = {
  error: null,
  searchResult: {},
  searchString: '',
  isFetching: false,
  selectedAddresses: [],
};

export const lightningAddressReducer = (
  state: LightningAddressRootType = initialState,
  action: Action
): LightningAddressRootType => {
  switch (action.type) {
    case FETCH_LIGHTNING_ADDRESS_REQUEST:
      return { ...state, isFetching: true, error: {} };

    case FETCH_LIGHTNING_ADDRESS_ERROR:
      return { ...state, isFetching: false, error: action.payload };

    case FETCH_LIGHTNING_ADDRESS_SUCCESS:
      return { ...state, isFetching: false, searchResult: action.payload };

    case CLEAR_SEARCHED_LIGHTNING_ADDRESS: {
      return { ...state, searchResult: {} };
    }

    case SELECT_LIGHTNING_ADDRESS: {
      const selectedLightningAddresses = uniqBy([action.payload, ...state.selectedAddresses], 'address');
      return { ...state, selectedAddresses: selectedLightningAddresses };
    }

    case REMOVE_SELECTED_LIGHTNING_ADDRESS: {
      const newSelectedLightningAddresses = state.selectedAddresses.filter(
        (addr) => addr.address !== action.payload.address
      );
      return { ...state, selectedAddresses: newSelectedLightningAddresses };
    }

    case CLEAR_LIGHTNING_ADDRESS_SELECTION: {
      return { ...state, selectedAddresses: [] };
    }

    case LOGOUT: {
      const newState = { ...initialState };
      return newState;
    }

    default:
      return state;
  }
};
