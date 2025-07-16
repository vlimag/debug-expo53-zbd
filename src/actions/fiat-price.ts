/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { FETCH_BTCUSD_REQUEST, FETCH_BTCUSD_SUCCESS } from '../constants/actions';
import { getBTCUSD } from '../services/fiat-api';
import { zebe } from '../utils/zebe';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { FetchBTCUSDFiatType } from '../types/fiat';

const fetchBTCUSDRequest = (): Action => ({
  type: FETCH_BTCUSD_REQUEST,
  payload: {},
});

const fetchBTCUSDSuccess = (data: FetchBTCUSDFiatType): Action => ({
  type: FETCH_BTCUSD_SUCCESS,
  payload: data,
});

export const fetchBTCUSD = (): ThunkAction => async (dispatch: Dispatch) => {
  dispatch(fetchBTCUSDRequest());
  const [, result] = await zebe(getBTCUSD());

  if (result) {
    const { data } = result;
    dispatch(fetchBTCUSDSuccess(data?.data));
    return data?.data;
  }
};
