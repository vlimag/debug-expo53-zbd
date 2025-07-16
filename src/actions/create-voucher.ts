/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { VOUCHERS_CREATE_SUCCESS_ROUTE } from '../constants/routes';
import { TOUCH_ID_ERR_MSG } from '../constants/biometric';
import { navigate } from '../router/navigation-service';
import { authorizeAction } from '../utils/biometric';
import { postCreateVoucher } from '../services/api';
import { zebe } from '../utils/zebe';
import { CREATE_VOUCHER_ERROR, CREATE_VOUCHER_REQUEST, CREATE_VOUCHER_SUCCESS } from '../constants/actions';
import type { Action, Dispatch, ThunkAction, GetState } from '../types/redux';
import type { ErrorType } from '../types/error';
import type { CreateVoucherParams, CreatedVoucherDataType } from '../types/wallet/voucher';

const createVoucherError = (error: ErrorType): Action => ({
  type: CREATE_VOUCHER_ERROR,
  payload: {
    error,
  },
});

const createVoucherRequest = (): Action => ({
  type: CREATE_VOUCHER_REQUEST,
  payload: {},
});

const createVoucherSuccess = (data: CreatedVoucherDataType): Action => ({
  type: CREATE_VOUCHER_SUCCESS,
  payload: data,
});

export const createVoucher =
  ({ amount, description, userId, walletId }: CreateVoucherParams): ThunkAction =>
  async (dispatch: Dispatch, getState: GetState) => {
    const {
      account: {
        data: { id, isEmailVerified },
      },
    } = getState();
    const { success, error: bioErr } = await authorizeAction(id, 'Verify to create voucher');

    if (!success) {
      throw new Error(TOUCH_ID_ERR_MSG[bioErr]);
    }

    dispatch(createVoucherRequest());

    if (!isEmailVerified) {
      dispatch(
        createVoucherError({
          title: 'Unverified User',
          message: 'Please verify your email address before creating or redeeming Vouchers.',
        })
      );
      return null;
    }

    const [error, result] = await zebe(
      postCreateVoucher({
        amount: amount.split(',').join(''),
        // remove commas just in case
        description,
        userId,
        walletId,
      })
    );

    if (error) {
      dispatch(createVoucherError(error));
    }

    if (result) {
      const {
        data: { data: voucherData },
      } = result;
      dispatch(createVoucherSuccess(voucherData));
      navigate(VOUCHERS_CREATE_SUCCESS_ROUTE, {
        voucher: voucherData,
      });
      return voucherData;
    }
  };
