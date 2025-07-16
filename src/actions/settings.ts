/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import { zebe } from '../utils/zebe';
import {
  FETCH_SETTINGS_SUCCESS,
  FETCH_SETTINGS_ERROR,
  FETCH_CURRENCIES_SUCCESS,
  POST_SETTINGS_SUCCESS,
  POST_SETTINGS_ERROR,
  POST_SETTINGS_REQUEST,
} from '../constants/actions';
import { getSettings, postSettings, getCurrencies } from '../services/api';
import { toastSuccess } from '../utils/toast';
import { fetchWallet } from './fetch-wallet';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import { CURRENCY_SETTING_ID } from '../constants/settings';

const setPostSettingsRequest = (): Action => ({
  type: POST_SETTINGS_REQUEST,
});

const setPostSettingsSuccess = (data): Action => ({
  type: POST_SETTINGS_SUCCESS,
  payload: {
    data,
  },
});

const setPostSettingsError = (): Action => ({
  type: POST_SETTINGS_ERROR,
});

const setFetchSettingsSuccess = (data): Action => ({
  type: FETCH_SETTINGS_SUCCESS,
  payload: {
    data,
  },
});

const setFetchSettingsError = (): Action => ({
  type: FETCH_SETTINGS_ERROR,
});

const setFetchCurrenciesSuccess = (data): Action => ({
  type: FETCH_CURRENCIES_SUCCESS,
  payload: {
    data,
  },
});

export const fetchCurrencies = (): ThunkAction => async (dispatch: Dispatch) => {
  const [err, result] = await zebe(getCurrencies());
  if (result?.data?.data) dispatch(setFetchCurrenciesSuccess(result.data?.data));
  if (err) dispatch(setFetchCurrenciesSuccess(err));
};

export const fetchSettings = (): ThunkAction => async (dispatch: Dispatch) => {
  const [err, result] = await zebe(getSettings());

  if (result?.data?.data) {
    dispatch(setFetchSettingsSuccess(result.data?.data));
  }

  if (err) {
    dispatch(setFetchSettingsError());
  }
};

export const updateCurrency =
  (currencyId: string, noToast: boolean | null | undefined = false): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(setPostSettingsRequest());
    const settings = {
      walletSettings: [
        {
          id: CURRENCY_SETTING_ID,
          value: currencyId,
        },
      ],
    };
    const [err, result] = await zebe(postSettings(settings));

    if (result?.data) {
      dispatch(setPostSettingsSuccess(result.data?.data));
      dispatch(fetchWallet());
      !noToast && toastSuccess('Successfully updated currency');
    }

    if (err) {
      dispatch(setPostSettingsError());
    }
  };
