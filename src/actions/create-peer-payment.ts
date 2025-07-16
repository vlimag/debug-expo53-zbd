/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */

// Actions
import { clearPeerPaymentSearch } from './peer-payment';
import { clearGifSearchTerm, clearSearchResultsGif, clearSelectedGif } from './gifs';
import { goToPeerPaymentRequestSuccessRoute } from './pageview';

// Services
import { postPeerPayment } from '../services/api';

// Utils
import { toastError } from '../utils/toast';
import { navigate } from '../router/navigation-service';
import { handleFirstCashOutEvent } from '../utils/cash-out';

// Constants
import {
  CREATE_PEER_PAYMENT_SUCCESS,
  CREATE_PEER_PAYMENT_REQUEST,
  CREATE_PEER_PAYMENT_ERROR,
} from '../constants/actions';
import { CONFIG_ENV } from '../config/env';
import { PEER_PAYMENT_TYPES } from '../constants/peer-payment';
import { PEER_PAYMENT_REQUEST_SUCCESS_ROUTE } from '../constants/routes';
import { POST_METHOD } from '../constants/api';

// Analytics
import { trackAppCashOutAttempt } from '../analytics/mixpanel/events';

// Types
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { CreatePeerPaymentsType } from '../types/peer-payment';
import { PaymentType } from '../types/wallet/invoice';

const createPeerPaymentError = (error: string): Action => ({
  type: CREATE_PEER_PAYMENT_ERROR,
  payload: {
    error,
  },
});

const createPeerPaymentRequest = (): Action => ({
  type: CREATE_PEER_PAYMENT_REQUEST,
  payload: {},
});

const createPeerPaymentSuccess = (data: Record<string, any>): Action => ({
  type: CREATE_PEER_PAYMENT_SUCCESS,
  payload: data,
});

export const createPeerPayments =
  (paymentType: string, paymentPayloads: CreatePeerPaymentsType, noSuccessScreen: Boolean = false): ThunkAction =>
  async (dispatch: Dispatch) => {
    dispatch(createPeerPaymentRequest());

    // Track cash out attempt
    const totalAmount = (paymentPayloads?.peerPayments ?? []).reduce((acc, payment) => {
      const amountNum = Number(payment?.amount ?? 0);
      return acc + amountNum;
    }, 0);

    try {
      const { data } = await postPeerPayment({
        peerPayments: paymentPayloads,
      });

      if (!data.success) {
        toastError('Cannot make a Request to this user at this time.', {
          route: CONFIG_ENV.PEER_PAYMENT_2_ENDPOINT,
          method: POST_METHOD,
        });

        trackAppCashOutAttempt({
          type: PaymentType.PeerPayment,
          amount_sats: totalAmount,
          tx_result: false,
          tx_error_message: data.message,
        });
        dispatch(createPeerPaymentError(data.message));
        return null;
      }

      trackAppCashOutAttempt({
        type: PaymentType.PeerPayment,
        amount_sats: totalAmount,
        tx_result: true,
      });

      const payments = data.data;
      const successPayments = [];
      payments.forEach(({ success, data: peerPayData }) => {
        if (success) {
          successPayments.push(peerPayData);
        }
      });

      if (successPayments.length > 0) {
        dispatch(createPeerPaymentSuccess(successPayments));
        dispatch(clearPeerPaymentSearch());
        // Clear GIF
        dispatch(clearGifSearchTerm());
        dispatch(clearSearchResultsGif());
        dispatch(clearSelectedGif());
        handleFirstCashOutEvent({ type: PaymentType.PeerPayment });

        // Only send to success route on REQUESTING mode
        // as the PAYMENT mode is handled on the view/component level
        if (paymentType === PEER_PAYMENT_TYPES.REQUEST) {
          dispatch(goToPeerPaymentRequestSuccessRoute());
          if (!noSuccessScreen) navigate(PEER_PAYMENT_REQUEST_SUCCESS_ROUTE);
        }
      }

      return data;
    } catch (err) {
      toastError('Cannot make a Request to this user at this time.', {
        route: CONFIG_ENV.PEER_PAYMENT_2_ENDPOINT,
        method: POST_METHOD,
      });
      dispatch(createPeerPaymentError(err.message));
    }
  };
