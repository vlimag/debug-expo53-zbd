/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import BigNumber from 'bignumber.js';

// Services
import { postPayInvoice } from '../services/api';
import { doLnurlFetchInvoiceAndPay } from '../services/lnurl';

// Utils
import { authorizeAction } from '../utils/biometric';
import { navigate } from '../router/navigation-service';
import { handleFirstCashOutEvent } from '../utils/cash-out';
import { toastError } from '../utils/toast';
import { alert } from '../utils/alert';
import { zebe } from '../utils/zebe';

// Constants
import { PAY_INVOICE_ERROR, PAY_INVOICE_REQUEST, PAY_INVOICE_SUCCESS } from '../constants/actions';
import { LNURL_PAY_SUCCESS_ROUTE } from '../constants/routes';
import { TOUCH_ID_ERR_MSG } from '../constants/biometric';

// Analytics
import { trackAppCashOutAttempt } from '../analytics/mixpanel/events';

// Types
import type { ErrorType } from '../types/error';
import type { Action, Dispatch, ThunkAction, GetState } from '../types/redux';
import { InvoiceType, PayInvoiceParams, PaymentType } from '../types/wallet/invoice';
import type { BaseResponse } from '../types/services/responses';

const payInvoiceError = (error: ErrorType): Action => ({
  type: PAY_INVOICE_ERROR,
  payload: {
    error,
  },
});

const payInvoiceRequest = (): Action => ({
  type: PAY_INVOICE_REQUEST,
  payload: {},
});

const payInvoiceSuccess = (data: BaseResponse<InvoiceType>): Action => ({
  type: PAY_INVOICE_SUCCESS,
  payload: data,
});

export const payInvoice =
  ({
    amount,
    invoice,
    comment,
    LNURLData,
    isLNURLPay,
    type,
    cashoutOption,
    disclosureIds,
  }: PayInvoiceParams): ThunkAction =>
  async (dispatch: Dispatch, getState: GetState) => {
    const {
      account: { data: userData },
      wallet: { data: walletData },
    } = getState();

    if (!userData.id) {
      return null;
    }

    const { success, error: authErr } = await authorizeAction(userData.id, 'Verify to make this payment');

    if (!success) {
      toastError(TOUCH_ID_ERR_MSG[authErr]);
      return null;
    }

    dispatch(payInvoiceRequest());

    // Handle normal BOLT11 Invoice Payment
    if (!isLNURLPay) {
      if (new BigNumber(amount).isGreaterThan(new BigNumber(walletData.balance))) {
        const error = {
          title: 'Cannot Pay',
          description: 'No enough balance.',
        };
        dispatch(payInvoiceError(error));
        alert(error);
        return null;
      }

      const payload: {
        walletId: string;
        invoice: string;
        amount?: string;
        disclosureIds?: number[];
      } = {
        walletId: walletData.id,
        invoice,
      };
      if (amount) payload.amount = amount;
      if (disclosureIds) payload.disclosureIds = disclosureIds;
      const [err, result] = await zebe(postPayInvoice(payload));

      if (err) {
        // Track cash out attempt
        trackAppCashOutAttempt({
          type,
          cashout_method: cashoutOption,
          amount_sats: Number(amount),
          tx_result: false,
          tx_error_message: err?.message,
          tx_error_code: err?.code ? String(err?.code) : '',
        });
        dispatch(payInvoiceError(err));
        return null;
      }

      if (result) {
        // Track cash out attempt
        trackAppCashOutAttempt({
          type,
          cashout_method: cashoutOption,
          amount_sats: Number(amount),
          tx_result: true,
        });
        dispatch(payInvoiceSuccess(result.data));
        handleFirstCashOutEvent({ type });
        return result.data.data;
      }
    } else {
      // Handle LNURL Pay flow
      try {
        const { paymentResponse, successAction, preimage } = await doLnurlFetchInvoiceAndPay(
          amount,
          comment,
          LNURLData,
          walletData.id,
          userData.username
        );
        // Track cash out attempt
        trackAppCashOutAttempt({
          type: type || PaymentType.Lnurl,
          cashout_method: cashoutOption,
          amount_sats: Number(amount),
          tx_result: true,
        });
        dispatch(payInvoiceSuccess(paymentResponse));
        handleFirstCashOutEvent({ type: type || PaymentType.Lnurl });
        navigate(LNURL_PAY_SUCCESS_ROUTE, {
          successAction,
          preimage,
          txId: paymentResponse.data.transactionId,
        });
      } catch (error) {
        alert(error);
        // Track cash out attempt
        trackAppCashOutAttempt({
          type: type || PaymentType.Lnurl,
          cashout_method: cashoutOption,
          amount_sats: Number(amount),
          tx_result: false,
          tx_error_message: error?.message,
          tx_error_code: error?.code,
        });
        dispatch(payInvoiceError(error));
        return null;
      }
    }
  };
