/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */

// Constants
import {
  CLEAR_SEARCHED_PEER_USER,
  CLEAR_PEER_PAYMENT_SEARCH,
  SET_PEER_PAYMENT_DESCRIPTION,
  SET_PEER_PAYMENT_PEER_SEARCH,
  SET_PEER_PAYMENT_PAGE_TITLE_PAY,
  SET_PEER_PAYMENT_PAGE_TITLE_REQUEST,
  SET_PEER_PAYMENT_PEER_SELECTED_USERS,
} from '../constants/actions';
import { PAY_TITLE, REQUEST_TITLE } from '../constants/payments';

// Types
import { UserType } from '../types/account/user';
import type { Action } from '../types/redux';

// Clears all the states searchedUser
export const clearSearchedPeerUser = (): Action => ({
  type: CLEAR_SEARCHED_PEER_USER,
  payload: {},
});
// Clears all the states related to selected and searched users
export const clearPeerPaymentSearch = (): Action => ({
  type: CLEAR_PEER_PAYMENT_SEARCH,
  payload: {},
});

export const setPeerPaymentDescription = (description: string): Action => ({
  type: SET_PEER_PAYMENT_DESCRIPTION,
  payload: {
    description,
  },
});

export const setPeerPaymentSearch = (searchString: string = ''): Action => ({
  type: SET_PEER_PAYMENT_PEER_SEARCH,
  payload: {
    searchString,
  },
});

export const setPeerPaymentPageTitlePay = (): Action => ({
  type: SET_PEER_PAYMENT_PAGE_TITLE_PAY,
  payload: {
    title: PAY_TITLE,
  },
});

export const setPeerPaymentPageTitleRequest = (): Action => ({
  type: SET_PEER_PAYMENT_PAGE_TITLE_REQUEST,
  payload: {
    title: REQUEST_TITLE,
  },
});

export const setPeerPaymentSelectedUser = (user: UserType): Action => ({
  type: SET_PEER_PAYMENT_PEER_SELECTED_USERS,
  payload: user,
});
