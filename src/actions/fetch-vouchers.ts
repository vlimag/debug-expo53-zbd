/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { getVouchers, getVoucherByTxId } from '../services/api';
import { zebe } from '../utils/zebe';
import {
  FETCH_VOUCHER_ERROR,
  FETCH_VOUCHER_REQUEST,
  FETCH_VOUCHER_SUCCESS,
  FETCH_VOUCHERS_ERROR,
  FETCH_VOUCHERS_REQUEST,
  FETCH_VOUCHERS_SUCCESS,
} from '../constants/actions';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';
import type { VoucherType } from '../types/wallet/voucher';

const fetchVouchersError = (error: ErrorType): Action => ({
  type: FETCH_VOUCHERS_ERROR,
  payload: {
    error,
  },
});

const fetchVouchersRequest = (): Action => ({
  type: FETCH_VOUCHERS_REQUEST,
  payload: {},
});

const fetchVouchersSuccess = (data: Record<string, any>): Action => ({
  type: FETCH_VOUCHERS_SUCCESS,
  payload: data,
});

export const fetchVouchers = (): ThunkAction => async (dispatch: Dispatch) => {
  dispatch(fetchVouchersRequest());
  const [err, result] = await zebe(getVouchers());

  if (err) {
    dispatch(fetchVouchersError(err));
  }

  if (result) {
    const { data } = result;
    const voucherData = data.data;
    const createdVouchers =
      voucherData.results &&
      voucherData.results.length &&
      voucherData.results.filter((voucher) => voucher.createTransactionId);
    const redeemedVouchers =
      voucherData.results &&
      voucherData.results.length &&
      voucherData.results.filter((voucher) => voucher.redeemedTransactionId);
    dispatch(
      fetchVouchersSuccess({
        created: createdVouchers,
        redeemed: redeemedVouchers,
      })
    );
    return data.data;
  }
};

const fetchVoucherError = (error: ErrorType): Action => ({
  type: FETCH_VOUCHER_ERROR,
  payload: {
    error,
  },
});

const fetchVoucherRequest = (): Action => ({
  type: FETCH_VOUCHER_REQUEST,
  payload: {},
});

const fetchVoucherSuccess = (data: VoucherType): Action => ({
  type: FETCH_VOUCHER_SUCCESS,
  payload: data,
});

export const fetchVoucherByTxId =
  (txId: string, txType: string): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(fetchVoucherRequest());
    const [err, result] = await zebe(getVoucherByTxId(txId, txType));

    if (err) {
      dispatch(fetchVoucherError(err));
    }

    if (result) {
      const { data } = result;
      const voucherData = data.data;
      dispatch(fetchVoucherSuccess(voucherData));
      return data.data;
    }
  };
