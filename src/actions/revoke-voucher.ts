/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { navigate } from '../router/navigation-service';
import { postRevokeVoucher } from '../services/api';
import { HOME_ROUTE } from '../constants/routes';
import { toastSuccess } from '../utils/toast';
import { fetchWallet } from './fetch-wallet';
import { alert } from '../utils/alert';
import { zebe } from '../utils/zebe';
import { REVOKE_VOUCHER_ERROR, REVOKE_VOUCHER_REQUEST, REVOKE_VOUCHER_SUCCESS } from '../constants/actions';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';
import type { VoucherType, RevokeVoucherParams } from '../types/wallet/voucher';

const revokeVoucherError = (error: ErrorType): Action => ({
  type: REVOKE_VOUCHER_ERROR,
  payload: {
    error,
  },
});

const revokeVoucherRequest = (): Action => ({
  type: REVOKE_VOUCHER_REQUEST,
  payload: {},
});

const revokeVoucherSuccess = (data: VoucherType): Action => ({
  type: REVOKE_VOUCHER_SUCCESS,
  payload: data,
});

export const revokeVoucher =
  ({ code, walletId, customAction }: RevokeVoucherParams): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(revokeVoucherRequest());
    const [err, result] = await zebe(
      postRevokeVoucher({
        code,
        walletId,
      })
    );

    if (err) {
      dispatch(revokeVoucherError(err));
      alert({
        title: 'Error',
        description: 'There was an error revoking this Voucher. Please try again.',
      });
    }

    if (result) {
      const { data } = result;
      const voucherData = data.data;
      dispatch(revokeVoucherSuccess(voucherData));
      dispatch(fetchWallet());
      toastSuccess('The Voucher has been revoked! You should see the funds back in your Wallet.');
      customAction ? customAction() : navigate(HOME_ROUTE);
      return data.data;
    }
  };
