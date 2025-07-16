/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

// Constants
import {
  LOGOUT,
  LOGIN_ERROR,
  LOGIN_REQUEST,
  OAUTH_ERROR,
  OAUTH_REQUEST,
  OAUTH_SUCCESS,
  OAUTH_SUCCESS_WITHOUT_2FA,
  SIGN_UP_ERROR,
  SET_2FA_VALUES,
  SIGN_UP_REQUEST,
  SIGN_UP_SUCCESS,
  FETCH_USER_ERROR,
  PATCH_USER_ERROR,
  CREATE_2FA_ERROR,
  FETCH_USER_SUCCESS,
  FETCH_USER_REQUEST,
  CREATE_2FA_REQUEST,
  PATCH_USER_SUCCESS,
  PATCH_USER_GAMERTAG_ERROR,
  PATCH_USER_GAMERTAG_REQUEST,
  PATCH_USER_GAMERTAG_SUCCESS,
  PATCH_USER_REQUEST,
  CREATE_2FA_SUCCESS,
  LOGIN_TWO_FACTOR_ENABLED,
  VALIDATE_2FA_TOKEN_ERROR,
  VALIDATE_2FA_TOKEN_REQUEST,
  VALIDATE_2FA_TOKEN_SUCCESS,
  RESET_2FA_AUTH_STATE,
  RESET_VALIDATE_2FA_TOKEN_ERR,
  RESET_PASSWORD_ERROR,
  RESET_PASSWORD_REQUEST,
  RESET_PASSWORD_SUCCESS,
  SET_VALIDATE_USER_ID_2FA,
  SET_VALIDATE_USER_SESSION_2FA,
  DELETE_USER_REQUEST,
  DELETE_USER_ERROR,
  DELETE_USER_SUCCESS,
  CLEAR_AUTH_ERRORS,
  SET_DEVICE_LOCATION,
  UPDATE_LOCAL_ZBD_PFP,
  CLEAR_AUTH_STATUS,
  SET_USER_COUNTRY,
  RESER_AUTH_ERROR,
} from '../constants/actions';

// Types
import type { Action } from '../types/redux';
import type { AccountRootType } from '../types/account/account';

export const initialState = {
  isFetching: false,
  isLoggingIn: false,
  hasUserRequestedDeletion: [],
  deviceLocation: '',
  twoFactorAuth: {
    dataUrl: '',
    totpKey: '',
    isValidToken: false,
    userId: '',
    sessionId: '',
    tempJWT: '',
  },
  data: {},
  error: {},
  oauthError: {},
  authError: {},

  country: null,
};

export const accountReducer = (state: AccountRootType = initialState, action: Action): AccountRootType => {
  switch (action.type) {
    // Requests
    case LOGIN_REQUEST:
    case OAUTH_REQUEST: {
      const newState = { ...state, isLoggingIn: true };
      return newState;
    }

    case SIGN_UP_REQUEST: {
      const newState = { ...state, isLoggingIn: true, isFetching: true };
      return newState;
    }

    case PATCH_USER_REQUEST:
    case PATCH_USER_GAMERTAG_REQUEST:
    case RESET_PASSWORD_REQUEST:
    case CREATE_2FA_REQUEST:
    case DELETE_USER_REQUEST:
    case FETCH_USER_REQUEST: {
      const newState = { ...state, isFetching: true };
      return newState;
    }

    case LOGIN_TWO_FACTOR_ENABLED: {
      const newState = { ...state, isLoggingIn: false };
      return newState;
    }

    case VALIDATE_2FA_TOKEN_REQUEST: {
      const newState = { ...state, isFetching: true, error: null, isLoggingIn: true };
      return newState;
    }

    case RESET_VALIDATE_2FA_TOKEN_ERR: {
      const newState = { ...state, error: action.payload, isFetching: false, isLoggingIn: false };
      return newState;
    }

    case RESET_2FA_AUTH_STATE: {
      return {
        ...state,
        twoFactorAuth: {
          tempJWT: '',
          dataUrl: '',
          totpKey: '',
          isValidToken: false,
          userId: '',
          sessionId: '',
        },
      };
    }

    // Errors
    case CREATE_2FA_ERROR: {
      return { ...state, isFetching: false, error: action.payload };
    }

    case LOGIN_ERROR: {
      const newState = {
        ...initialState,
        oauthError: null,
        error: action.payload,
        authError: action.payload,
        isLoggingIn: false,
        isFetching: false,
      };
      return newState;
    }

    case OAUTH_ERROR: {
      const newState = {
        ...initialState,
        oauthError: action.payload,
        authError: action.payload,
        error: null,
        isLoggingIn: false,
        isFetching: false,
      };
      return newState;
    }

    case RESER_AUTH_ERROR: {
      const newState = {
        ...initialState,
        authError: null,
      };
      return newState;
    }

    case SIGN_UP_ERROR: {
      const newState = {
        ...initialState,
        error: action.payload,
        authError: action.payload,
        isLoggingIn: false,
        isFetching: false,
      };
      return newState;
    }

    case PATCH_USER_ERROR:
    case RESET_PASSWORD_ERROR:
    case PATCH_USER_GAMERTAG_ERROR:
    case DELETE_USER_ERROR:
    case FETCH_USER_ERROR: {
      const newState = { ...state, error: action.payload, isLoggingIn: false, isFetching: false };
      return newState;
    }

    case VALIDATE_2FA_TOKEN_ERROR: {
      const newState = { ...state, error: action.payload, isLoggingIn: false, isFetching: false };
      return newState;
    }

    case UPDATE_LOCAL_ZBD_PFP: {
      const newState = {
        ...state,
        account: { ...(state || {}), data: { ...(state?.data || {}), image: action.payload } },
      };
      return newState;
    }

    case SET_USER_COUNTRY: {
      return { ...state, country: action.payload.country };
    }

    // Success
    case SIGN_UP_SUCCESS:
    case OAUTH_SUCCESS:
    case OAUTH_SUCCESS_WITHOUT_2FA:
    case PATCH_USER_SUCCESS:
    case PATCH_USER_GAMERTAG_SUCCESS:
    case FETCH_USER_SUCCESS: {
      const newState = {
        ...state,
        isFetching: false,
        isLoggingIn: false,
        data: { ...state.data, ...action.payload },
        error: null,
      };
      return newState;
    }

    case SET_DEVICE_LOCATION: {
      const newState = { ...state, deviceLocation: action.payload };
      return newState;
    }

    // Misc
    case RESET_PASSWORD_SUCCESS: {
      return { ...state };
    }

    case LOGOUT: {
      return { ...initialState };
    }

    case DELETE_USER_SUCCESS: {
      const newState = {
        ...state,
        hasUserRequestedDeletion: action.payload,
        isFetching: false,
        isLoggingIn: false,
        error: null,
      };
      return newState;
    }

    case SET_VALIDATE_USER_ID_2FA: {
      const newState = {
        ...state,
        twoFactorAuth: { ...state.twoFactorAuth, userId: action.payload.userId },
        error: null,
      };
      return newState;
    }

    case SET_VALIDATE_USER_SESSION_2FA: {
      const newState = {
        ...state,
        twoFactorAuth: { ...state.twoFactorAuth, sessionId: action.payload.sessionId },
        error: null,
      };
      return newState;
    }

    case CREATE_2FA_SUCCESS:
    case VALIDATE_2FA_TOKEN_SUCCESS:
    case SET_2FA_VALUES: {
      const newState = {
        ...state,
        isFetching: false,
        isLoggingIn: false,
        twoFactorAuth: { ...state.twoFactorAuth, ...action.payload },
        error: null,
      };
      return newState;
    }

    case CLEAR_AUTH_ERRORS: {
      return { ...state, error: null };
    }

    case CLEAR_AUTH_STATUS: {
      return { ...state, isLoggingIn: false };
    }

    // Default
    default:
      return state;
  }
};
