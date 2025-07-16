/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// Actions
import { ADD_CARD_ID } from '../constants/actions';
// Types
import type { Action } from '../types/redux';
import { TimeLeftCardManagerType } from '../types/time-left-card-manager';

export const initialState: TimeLeftCardManagerType = {
  cardIds: {},
};

export const timeLeftCardManagerReducer = (
  state: TimeLeftCardManagerType = initialState,
  action: Action
): TimeLeftCardManagerType => {
  switch (action.type) {
    case ADD_CARD_ID: {
      const newObj = { ...state.cardIds };
      newObj[action.payload.id] = true;
      return { ...state, cardIds: newObj };
    }

    default:
      return state;
  }
};
