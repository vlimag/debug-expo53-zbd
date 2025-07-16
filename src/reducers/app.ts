/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

// Types
import type { Action } from '../types/redux';
import { AppRootType } from '../types/app';

// Constants
import { SET_USER_AGENT, SET_REFERRAL_TWO_FOR_TWO_MODAL } from '../constants/actions';

// Utils
import { generateSessionId } from '../types/generate-session-id';

export const initialState: AppRootType = {
  userAgent: null,
  sessionId: generateSessionId().sessionId,
  sessionIdError: generateSessionId().sessionIdError,
  referralTwoForTwoModal: false,
};
/**
 * this state does not get saved on app launch
 * see store/index.ts -> blacklist
 */
export const appReducer = (state = initialState, action: Action) => {
  switch (action.type) {
    case SET_USER_AGENT: {
      return { ...state, userAgent: action.payload.userAgent };
    }
    case SET_REFERRAL_TWO_FOR_TWO_MODAL: {
      return { ...state, referralTwoForTwoModal: action.payload.referralTwoForTwoModal };
    }

    default:
      return state;
  }
};
