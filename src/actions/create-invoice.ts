/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { goBack, navigate } from '../router/navigation-service';
import { postCreateInvoice } from '../services/api';
import { alert } from '../utils/alert';
import { zebe } from '../utils/zebe';
import {
  CREATE_INVOICE_ERROR,
  CREATE_INVOICE_REQUEST,
  CREATE_INVOICE_SUCCESS,
  CREATE_LNURL_INVOICE_ERROR,
} from '../constants/actions';
import { LNURL_WITHDRAW_SUCCESS_ROUTE, CREATE_INVOICE_SUCCESS_ROUTE } from '../constants/routes';
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';
import type { ChargeType } from '../types/wallet/charge';
import type { CreateInvoiceParams } from '../types/wallet/invoice';

const createLNURLInvoiceError = (): Action => ({
  type: CREATE_LNURL_INVOICE_ERROR,
  payload: {},
});

const createInvoiceError = (error: ErrorType): Action => ({
  type: CREATE_INVOICE_ERROR,
  payload: {
    error,
  },
});

const createInvoiceRequest = (): Action => ({
  type: CREATE_INVOICE_REQUEST,
  payload: {},
});

const createInvoiceSuccess = (data: ChargeType): Action => ({
  type: CREATE_INVOICE_SUCCESS,
  payload: data,
});

export const createInvoice =
  ({ amount, description, walletId, isLNURLWithdrawal, LNURLData, noNavigation }: CreateInvoiceParams): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(createInvoiceRequest());
    const [error, result] = await zebe(
      postCreateInvoice({
        amount,
        walletId,
        description,
      })
    );

    if (error) {
      dispatch(createInvoiceError(error));
    }

    if (result) {
      const {
        data: { data: invoiceData },
      } = result;

      if (!isLNURLWithdrawal) {
        dispatch(createInvoiceSuccess(invoiceData));
        if (noNavigation) return invoiceData;
        // Navigate to QR Code
        navigate(CREATE_INVOICE_SUCCESS_ROUTE, {
          amount: invoiceData.amount,
          invoice: invoiceData.invoiceRequest,
          description: invoiceData.description,
          expiresAt: invoiceData.invoiceExpiresAt,
        });
      } else {
        // Handles LNURL Scenarios
        const { callback, k1 } = LNURLData;
        const connector = callback.includes('?') ? '&' : '?';
        const LNURL_FETCH = `${callback}${connector}k1=${k1}&pr=${invoiceData.invoiceRequest}`;
        let res;
        let response: {
          status?: string;
          reason?: string;
        } = {};

        try {
          res = await fetch(LNURL_FETCH, {
            method: 'GET',
          });
          response = await res.json();
        } catch (err) {
          dispatch(createLNURLInvoiceError());
          alert({
            title: 'Provider Timeout',
            description: 'Could not perform Withdrawal.',
          });
          goBack();
        }

        // If LNURL Service returns OK, withdrawal was successful
        if (response?.status === 'OK') {
          dispatch(createInvoiceSuccess(invoiceData));
          navigate(LNURL_WITHDRAW_SUCCESS_ROUTE);
        }

        // If LNURL Service returns ERROR, withdrawal request errored out
        if (response?.status === 'ERROR') {
          dispatch(createLNURLInvoiceError());
          alert({
            title: 'Error',
            description: response.reason || 'Could not perform Withdrawal.',
          });
          goBack();
        }
      }
    }
  };
