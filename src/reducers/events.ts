/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// Actions
import {
  BOTTOM_NAV_ROUTE_NAME,
  FETCH_WALLET_SUCCESS,
  LOGOUT,
  ROUTE_NAME,
  SET_HAS_RENDERED_SCREEN,
} from '../constants/actions';

// Constants
import * as routes from '../constants/routes';

// Types
import type { Action } from '../types/redux';
import { EventsRootType } from '../types/events';

export const initialStateEvents: EventsRootType = {
  hasRenderedScreen: false,
  routeName: undefined,
  bottomNavRouteName: routes.INITIAL_ROUTE_BOTTOM_NAV,
  hasFetchedWallet: false,
};

export const eventsReducer = (state: EventsRootType = initialStateEvents, action: Action): EventsRootType => {
  switch (action.type) {
    case SET_HAS_RENDERED_SCREEN:
      return { ...state, hasRenderedScreen: action.payload.flag };

    case ROUTE_NAME: {
      return {
        ...state,
        routeName: action.payload.routeName,
      };
    }

    case BOTTOM_NAV_ROUTE_NAME: {
      return {
        ...state,
        bottomNavRouteName: action.payload.bottomNavRouteName,
      };
    }

    case FETCH_WALLET_SUCCESS: {
      return { ...state, hasFetchedWallet: true };
    }

    case LOGOUT: {
      const newState = { ...initialStateEvents };
      return newState;
    }

    default:
      return state;
  }
};
