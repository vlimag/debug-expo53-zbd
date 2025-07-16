/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
// Constants
import { CLEAR_DEEPLINK_ACTION, SET_DEEPLINK_ACTION } from '../constants/actions';
import { ADJOE_DEEPLINK, REFERRALS_TWO_FOR_TWO_LINK } from '../constants/deeplinking';

// Services
import { launchAdjoePlaytime } from '../services/adjoe';

// Types
import type { Action, Dispatch, GetState, ThunkAction } from '../types/redux';

// Actions
import { setReferralTwoForTwoModal } from './app';

const clearAction = (): Action => ({
  type: CLEAR_DEEPLINK_ACTION,
  payload: {},
});

const setAction = (payload): Action => ({
  type: SET_DEEPLINK_ACTION,
  payload,
});

export const setDeeplinkAction =
  ({ link }: { link: string }): ThunkAction =>
  async (dispatch: Dispatch) => {
    switch (link) {
      case ADJOE_DEEPLINK:
        dispatch(setAction(launchAdjoePlaytime));
        break;
      case REFERRALS_TWO_FOR_TWO_LINK:
        dispatch(setReferralTwoForTwoModal({ referralTwoForTwoModal: true }));
        break;
      case null:
        dispatch(clearAction());
        break;

      default:
        // Extend statement as more deeplinks are added
        break;
    }
  };

export const executeDeeplinkAction = (): ThunkAction => async (dispatch: Dispatch, getState: GetState) => {
  const { deeplinking } = getState();
  if (deeplinking?.deeplinkAction) deeplinking.deeplinkAction();
  dispatch(clearAction());
};
