/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import {
  LOGOUT,
  FETCH_GIFS_ERROR,
  SET_SELECTED_GIF,
  FETCH_GIFS_REQUEST,
  FETCH_GIFS_SUCCESS,
  CLEAR_SELECTED_GIF,
  SET_GIF_SEARCH_TERM,
  CLEAR_GIF_SEARCH_TERM,
  CLEAR_SEARCH_RESULTS_GIF,
} from '../constants/actions';
import type { Action } from '../types/redux';

export const initialState: Record<string, any> = {
  isFetching: false,
  selectedGifUrl: '',
  searchResults: [],
  searchTerm: '',
  error: {},
};

export const gifsReducer = (state: Record<string, any> = initialState, action: Action): Record<string, any> => {
  switch (action.type) {
    case CLEAR_SELECTED_GIF:
      return { ...state, selectedGifUrl: '' };

    case CLEAR_SEARCH_RESULTS_GIF:
      return { ...state, searchResults: [] };

    case SET_SELECTED_GIF:
      return { ...state, selectedGifUrl: action.payload.selectedGifUrl };

    case CLEAR_GIF_SEARCH_TERM:
      return { ...state, searchTerm: '' };

    case SET_GIF_SEARCH_TERM:
      return { ...state, searchTerm: action.payload.searchTerm };

    case FETCH_GIFS_REQUEST:
      return { ...state, isFetching: true, error: {} };

    case FETCH_GIFS_ERROR:
      return { ...state, isFetching: false, error: action.payload };

    case FETCH_GIFS_SUCCESS:
      return { ...state, isFetching: false, searchResults: action.payload.data };

    case LOGOUT: {
      const newState = { ...initialState };
      return newState;
    }

    default:
      return state;
  }
};
