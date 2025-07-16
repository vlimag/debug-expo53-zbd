/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import {
  FETCHING_TODAYS_POLL,
  SET_POLL_CONFIG,
  SET_POLL_RESULTS,
  SET_POLL_STATUS,
  SET_TODAYS_POLL,
  SET_TODAYS_POLL_ERORR,
} from '../constants/actions';
import type { Action } from '../types/redux';

export const initialState: Record<string, any> = {
  todaysPoll: null,
  config: null,
  results: null,
  statuses: {},
  isFetchingTodaysPoll: false,
  error: null,
};

export const pollsReducer = (state: Record<string, any> = initialState, action: Action): Record<string, any> => {
  switch (action.type) {
    case SET_TODAYS_POLL:
      return { ...state, error: null, todaysPoll: action.payload?.id ? action.payload : null };

    case SET_TODAYS_POLL_ERORR: {
      return { ...state, error: action.payload.error, isFetchingTodaysPoll: false };
    }
    case SET_POLL_CONFIG:
      return { ...state, config: action.payload };

    case SET_POLL_RESULTS:
      return { ...state, results: action.payload };

    case FETCHING_TODAYS_POLL:
      return { ...state, isFetchingTodaysPoll: action.payload };

    case SET_POLL_STATUS:
      return { ...state, statuses: { ...state.statuses, [action.payload.id]: { ...action.payload } } };

    default:
      return state;
  }
};
