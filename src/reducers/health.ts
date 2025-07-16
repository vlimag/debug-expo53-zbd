/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import type { Action } from '../types/redux';
import { LOGOUT, SET_ERROR } from '../constants/actions';

export type AppHealthRootType = { error: Error | null };

const initialState: AppHealthRootType = {
  error: null,
};

export const appHealthReducer = (state: AppHealthRootType = initialState, action: Action): AppHealthRootType => {
  switch (action.type) {
    case SET_ERROR:
      return { ...state, error: { name: action.payload.name, message: String(action.payload) } };

    case LOGOUT: {
      const newState = { ...initialState };
      return newState;
    }

    default:
      return state;
  }
};
