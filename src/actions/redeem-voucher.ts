/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

// Types
import type { VoucherType, RedeemVoucherParams } from '../types/wallet/voucher';
import type { Action, Dispatch, ThunkAction, GetState } from '../types/redux';
import type { ErrorType } from '../types/error';

// Constants
import { REDEEM_VOUCHER_ERROR, REDEEM_VOUCHER_REQUEST, REDEEM_VOUCHER_SUCCESS } from '../constants/actions';
import { VOUCHERS_REDEEM_SUCCESS_ROUTE } from '../constants/routes';

// Utils
import { zebe } from '../utils/zebe';
import { navigate } from '../router/navigation-service';

// Services
import { postRedeemVoucher } from '../services/api';

const redeemVoucherError = (error: ErrorType): Action => ({
  type: REDEEM_VOUCHER_ERROR,
  payload: {
    error,
  },
});

const redeemVoucherRequest = (): Action => ({
  type: REDEEM_VOUCHER_REQUEST,
  payload: {},
});

const redeemVoucherSuccess = (data: VoucherType): Action => ({
  type: REDEEM_VOUCHER_SUCCESS,
  payload: data,
});

export const redeemVoucher =
  ({ code, walletId }: RedeemVoucherParams): ThunkAction =>
  async (dispatch: Dispatch, getState: GetState) => {
    dispatch(redeemVoucherRequest());
    const state = getState();
    const { account } = state;
    const { isEmailVerified } = account.data;

    if (!isEmailVerified) {
      dispatch(
        redeemVoucherError({
          title: 'Unverified User',
          message: 'Please verify your email address before creating or redeeming Vouchers.',
        })
      );
      return;
    }

    const [error, result] = await zebe(
      postRedeemVoucher({
        code,
        walletId,
      })
    );

    if (error) {
      const message = error.message || 'Unabled to redeem this voucher.';
      dispatch(redeemVoucherError({ ...error, message }));
    }

    if (result) {
      const {
        data: { data: voucherData },
      } = result;
      dispatch(redeemVoucherSuccess(voucherData));
      navigate(VOUCHERS_REDEEM_SUCCESS_ROUTE, {
        voucher: voucherData,
      });
    }
  };
