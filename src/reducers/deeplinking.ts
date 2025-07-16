/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { SET_DEEPLINK_ACTION, CLEAR_DEEPLINK_ACTION } from '../constants/actions';
import type { Action } from '../types/redux';

export const initialState = {
  deeplinkAction: null,
};

export const deeplinkingReducer = (state = initialState, action: Action) => {
  switch (action.type) {
    case SET_DEEPLINK_ACTION:
      return { ...state, deeplinkAction: action.payload };

    case CLEAR_DEEPLINK_ACTION:
      return { ...state, deeplinkAction: null };

    default:
      return state;
  }
};
