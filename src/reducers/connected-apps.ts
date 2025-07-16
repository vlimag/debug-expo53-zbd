/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import {
  DISCONNECT_APP_REQUEST,
  DISCONNECT_APP_SUCCESS,
  DISCONNECT_APP_ERROR,
  FETCH_CONNECTED_APPS_REQUEST,
  FETCH_CONNECTED_APPS_SUCCESS,
  FETCH_CONNECTED_APPS_ERROR,
  FETCH_CONNECTED_APP_DETAILS_REQUEST,
  FETCH_CONNECTED_APP_DETAILS_SUCCESS,
  FETCH_CONNECTED_APP_DETAILS_ERROR,
} from '../constants/actions';
import type { Action } from '../types/redux';
import type { ConnectedAppsRootType } from '../types/connected-apps';

export const initialState: ConnectedAppsRootType = {
  apps: [],
  appDetails: {},
  isFetching: false,
  isDisconnecting: false,
};

export const connectedAppsReducer = (
  state: ConnectedAppsRootType = initialState,
  action: Action
): ConnectedAppsRootType => {
  switch (action.type) {
    case FETCH_CONNECTED_APPS_ERROR: {
      return { ...state, isFetching: false };
    }

    case FETCH_CONNECTED_APPS_REQUEST: {
      return { ...state, isFetching: true };
    }

    case FETCH_CONNECTED_APPS_SUCCESS: {
      return { ...state, isFetching: false, apps: action.payload };
    }

    case FETCH_CONNECTED_APP_DETAILS_ERROR: {
      return { ...state, isFetching: false };
    }

    case FETCH_CONNECTED_APP_DETAILS_REQUEST: {
      return { ...state, isFetching: true };
    }

    case FETCH_CONNECTED_APP_DETAILS_SUCCESS: {
      return { ...state, isFetching: false, appDetails: action.payload };
    }

    case DISCONNECT_APP_ERROR: {
      return { ...state, isDisconnecting: false };
    }

    case DISCONNECT_APP_REQUEST: {
      return { ...state, isDisconnecting: true };
    }

    case DISCONNECT_APP_SUCCESS: {
      return { ...state, isDisconnecting: false };
    }

    default:
      return state;
  }
};
