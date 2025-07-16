/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { getVoucherTransactions } from '../services/api';
import { zebe } from '../utils/zebe';
import {
  FETCH_VOUCHER_TRANSACTIONS_ERROR,
  FETCH_VOUCHER_TRANSACTIONS_REQUEST,
  FETCH_VOUCHER_TRANSACTIONS_SUCCESS,
} from '../constants/actions';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';
import type { TransactionType } from '../types/wallet/transaction';

const fetchVoucherTxsError = (error: ErrorType): Action => ({
  type: FETCH_VOUCHER_TRANSACTIONS_ERROR,
  payload: {
    error,
  },
});

const fetchVoucherTxsRequest = (): Action => ({
  type: FETCH_VOUCHER_TRANSACTIONS_REQUEST,
  payload: {},
});

const fetchVoucherTxsSuccess = (data: Array<TransactionType>): Action => ({
  type: FETCH_VOUCHER_TRANSACTIONS_SUCCESS,
  payload: data,
});

export const fetchVoucherTxs = (): ThunkAction => async (dispatch: Dispatch) => {
  dispatch(fetchVoucherTxsRequest());
  const [err, result] = await zebe(getVoucherTransactions());

  if (err) {
    dispatch(
      fetchVoucherTxsError({
        message: err.message,
      })
    );
  }

  if (result) {
    const { data } = result;
    const txData = data.data;
    dispatch(fetchVoucherTxsSuccess(txData));
    return data.data;
  }
};
