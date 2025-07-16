/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import type { Action } from '../types/redux';
import { FingerprintRootType } from '../types/fingerprint';
import { SET_MUST_RETRY_FINGERPRINT, SET_RETRYING_FINGERPRINT } from '../constants/actions';

export const initialState: FingerprintRootType = {
  mustRetryFingerprint: false,
  ipAddress: null,
  retryingFingerprint: false,
};

export const fingerprintReducer = (state = initialState, action: Action) => {
  switch (action.type) {
    case SET_MUST_RETRY_FINGERPRINT: {
      return { ...state, mustRetryFingerprint: action.payload.flag, ipAddress: action.payload.ipAddress };
    }

    case SET_RETRYING_FINGERPRINT: {
      return { ...state, retryingFingerprint: action.payload.flag };
    }

    default:
      return state;
  }
};
