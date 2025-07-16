/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import type { Action } from '../types/redux';
import {
  SET_SELECTED_GIF,
  CLEAR_SELECTED_GIF,
  SET_GIF_SEARCH_TERM,
  CLEAR_GIF_SEARCH_TERM,
  CLEAR_SEARCH_RESULTS_GIF,
} from '../constants/actions';

export const setSelectedGif = (selectedGifUrl: string): Action => ({
  type: SET_SELECTED_GIF,
  payload: {
    selectedGifUrl,
  },
});

export const clearSelectedGif = (): Action => ({
  type: CLEAR_SELECTED_GIF,
  payload: {},
});

export const clearSearchResultsGif = (): Action => ({
  type: CLEAR_SEARCH_RESULTS_GIF,
  payload: {},
});

export const setGifSearchTerm = (searchTerm: string): Action => ({
  type: SET_GIF_SEARCH_TERM,
  payload: {
    searchTerm,
  },
});

export const clearGifSearchTerm = (): Action => ({
  type: CLEAR_GIF_SEARCH_TERM,
  payload: {},
});
