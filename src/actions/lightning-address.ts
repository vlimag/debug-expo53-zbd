/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import { queryLightningAddress } from '../services/lnurl';
import { zebe } from '../utils/zebe';
import {
  SELECT_LIGHTNING_ADDRESS,
  FETCH_LIGHTNING_ADDRESS_ERROR,
  FETCH_LIGHTNING_ADDRESS_SUCCESS,
  FETCH_LIGHTNING_ADDRESS_REQUEST,
  CLEAR_SEARCHED_LIGHTNING_ADDRESS,
  CLEAR_LIGHTNING_ADDRESS_SELECTION,
  REMOVE_SELECTED_LIGHTNING_ADDRESS,
} from '../constants/actions';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';
import type { LightningAddressType } from '../types/lightning-address';

export const clearSearchedLightningAddress = (): Action => ({
  type: CLEAR_SEARCHED_LIGHTNING_ADDRESS,
  payload: {},
});

export const clearSelectedLightningAddress = (): Action => ({
  type: CLEAR_LIGHTNING_ADDRESS_SELECTION,
  payload: {},
});

export const selectLightningAddress = (lightningAddress: Record<string, any>): Action => ({
  type: SELECT_LIGHTNING_ADDRESS,
  payload: lightningAddress,
});

export const removeSelectedLightningAddress = (lightningAddress: Record<string, any>): Action => ({
  type: REMOVE_SELECTED_LIGHTNING_ADDRESS,
  payload: lightningAddress,
});

const fetchLightningAddressError = (error: ErrorType): Action => ({
  type: FETCH_LIGHTNING_ADDRESS_ERROR,
  payload: {
    error,
  },
});

const fetchLightningAddressRequest = (): Action => ({
  type: FETCH_LIGHTNING_ADDRESS_REQUEST,
  payload: {},
});

const fetchLightningAddressSuccess = (data: LightningAddressType): Action => ({
  type: FETCH_LIGHTNING_ADDRESS_SUCCESS,
  payload: data,
});

export const fetchLightningAddress =
  (term: string): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(fetchLightningAddressRequest());
    const [err, result] = await zebe(queryLightningAddress(term));

    if (err) {
      dispatch(fetchLightningAddressError(err));
    }

    if (result) {
      dispatch(fetchLightningAddressSuccess(result));
      return result;
    }

    return null;
  };
