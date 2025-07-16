/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import uniqBy from 'lodash.uniqby';
import objectFromEntries from 'object.fromentries';
import {
  LOGOUT,
  CLEAR_SEARCHED_PEER_USER,
  FETCH_PEER_USERS_SUCCESS,
  FETCH_PEER_USERS_REQUEST,
  FETCH_PEER_USERS_ERROR,
  CREATE_PEER_PAYMENT_SUCCESS,
  CREATE_PEER_PAYMENT_REQUEST,
  CREATE_PEER_PAYMENT_ERROR,
  UPDATE_PEER_PAYMENT_REQUEST,
  UPDATE_PEER_PAYMENT_ERROR,
  UPDATE_PEER_PAYMENT_SUCCESS,
  FETCH_USERS_BY_USER_IDS_SUCCESS,
  FETCH_USERS_BY_USER_IDS_ERROR,
  FETCH_USERS_BY_USER_IDS_REQUEST,
  FETCH_ENTITIES_BY_ID_SUCCESS,
  FETCH_ENTITIES_BY_ID_ERROR,
  FETCH_ENTITIES_BY_ID_REQUEST,
  FETCH_PEER_PAYMENTS_SUCCESS,
  FETCH_PEER_PAYMENTS_REQUEST,
  FETCH_PEER_PAYMENTS_ERROR,
  CLEAR_PEER_PAYMENT_SEARCH,
  SET_PEER_PAYMENT_DESCRIPTION,
  SET_PEER_PAYMENT_PEER_SEARCH,
  SET_PEER_PAYMENT_PEER_SELECTED_USERS,
  SET_PEER_PAYMENT_PAGE_TITLE_PAY,
  SET_PEER_PAYMENT_PAGE_TITLE_REQUEST,
} from '../constants/actions';
import type { Action } from '../types/redux';
import type { PeerPaymentRootType } from '../types/peer-payment';
import { REQUEST_TITLE } from '../constants/payments';

export const initialState: PeerPaymentRootType = {
  users: [],
  entityMap: {},
  pendingPayments: [],
  isFetching: false,
  searchUsers: [],
  recentUsers: [],
  payments: [],
  error: {},
  searchString: '',
  description: '',
  title: REQUEST_TITLE,
  selectedUsers: {},
};

export const peerPaymentReducer = (state: PeerPaymentRootType = initialState, action: Action): PeerPaymentRootType => {
  switch (action.type) {
    case SET_PEER_PAYMENT_DESCRIPTION: {
      return { ...state, description: action.payload.description };
    }

    case SET_PEER_PAYMENT_PEER_SEARCH: {
      return { ...state, searchString: action.payload.searchString };
    }

    case SET_PEER_PAYMENT_PAGE_TITLE_PAY:
    case SET_PEER_PAYMENT_PAGE_TITLE_REQUEST: {
      return { ...state, title: action.payload.title };
    }

    case CLEAR_PEER_PAYMENT_SEARCH: {
      return { ...state, description: '', searchUsers: [], searchString: '', isFetching: false, selectedUsers: {} };
    }

    case CLEAR_SEARCHED_PEER_USER: {
      return { ...state, searchUsers: [] };
    }

    case UPDATE_PEER_PAYMENT_REQUEST:
    case FETCH_USERS_BY_USER_IDS_REQUEST:
    case FETCH_ENTITIES_BY_ID_REQUEST:
    case FETCH_PEER_PAYMENTS_REQUEST:
    case CREATE_PEER_PAYMENT_REQUEST:
    case FETCH_PEER_USERS_REQUEST: {
      return { ...state, isFetching: true };
    }

    case CREATE_PEER_PAYMENT_SUCCESS: {
      return {
        ...state,
        isFetching: false,
        description: initialState.description,
        searchString: initialState.searchString,
        selectedUsers: initialState.selectedUsers,
        payments: [...state.payments, ...action.payload],
      };
    }

    case UPDATE_PEER_PAYMENT_SUCCESS: {
      return {
        ...state,
        isFetching: false,
        description: initialState.description,
        searchString: initialState.searchString,
        selectedUsers: initialState.selectedUsers,
      };
    }

    case FETCH_PEER_USERS_SUCCESS: {
      return { ...state, isFetching: false, searchUsers: action.payload };
    }

    case FETCH_PEER_PAYMENTS_SUCCESS: {
      return { ...state, isFetching: false, pendingPayments: action.payload };
    }

    case FETCH_USERS_BY_USER_IDS_ERROR:
    case FETCH_ENTITIES_BY_ID_ERROR:
    case FETCH_PEER_PAYMENTS_ERROR:
    case UPDATE_PEER_PAYMENT_ERROR:
    case CREATE_PEER_PAYMENT_ERROR:
    case FETCH_PEER_USERS_ERROR: {
      return { ...state, isFetching: false, error: action.payload.error };
    }

    case FETCH_USERS_BY_USER_IDS_SUCCESS: {
      const newRecentUsers = uniqBy([...state.recentUsers, ...action.payload], 'id');
      return { ...state, isFetching: false, recentUsers: newRecentUsers };
    }

    case FETCH_ENTITIES_BY_ID_SUCCESS: {
      return {
        ...state,
        isFetching: false,
        entityMap: { ...state.entityMap, ...objectFromEntries(action.payload.map((e) => [e.id, e])) },
      };
    }

    case SET_PEER_PAYMENT_PEER_SELECTED_USERS: {
      if (state.selectedUsers[action.payload.userId]) {
        const newSelectedUsers = state.selectedUsers;
        delete newSelectedUsers[action.payload.userId];
        return { ...state, selectedUsers: newSelectedUsers };
      }

      return { ...state, selectedUsers: { ...state.selectedUsers, [action.payload.userId]: action.payload } };
    }

    case LOGOUT: {
      const newState = { ...initialState };
      return newState;
    }

    default:
      return state;
  }
};
