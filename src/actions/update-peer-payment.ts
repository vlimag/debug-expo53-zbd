/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import { PEER_PAYMENT_UPDATE_ACTIONS } from '../constants/peer-payment';
import { toastSuccess, toastError } from '../utils/toast';
import { fetchPeerPayments } from './fetch-peer-payments';
import { TOUCH_ID_ERR_MSG } from '../constants/biometric';
import { postPeerPaymentUpdate } from '../services/api';
import { authorizeAction } from '../utils/biometric';
import { fetchWallet } from './fetch-wallet';
import {
  UPDATE_PEER_PAYMENT_SUCCESS,
  UPDATE_PEER_PAYMENT_REQUEST,
  UPDATE_PEER_PAYMENT_ERROR,
} from '../constants/actions';
import type { Action, Dispatch, GetState, ThunkAction } from '../types/redux';

const updatePeerPaymentError = (error: string): Action => ({
  type: UPDATE_PEER_PAYMENT_ERROR,
  payload: {
    error,
  },
});

const updatePeerPaymentRequest = (): Action => ({
  type: UPDATE_PEER_PAYMENT_REQUEST,
  payload: {},
});

const updatePeerPaymentSuccess = (data: Array<Record<string, any>>): Action => ({
  type: UPDATE_PEER_PAYMENT_SUCCESS,
  payload: data,
});

// This updates a pending peer payment request
export const updatePeerPayments =
  (peerPaymentId: string, actionType: string): ThunkAction =>
  async (dispatch: Dispatch, getState: GetState) => {
    const {
      account: {
        data: { id },
      },
      peerPayment: { pendingPayments },
    } = getState();

    if (actionType === PEER_PAYMENT_UPDATE_ACTIONS.SETTLE) {
      const { success, error: authErr } = await authorizeAction(id, 'Verify to make this payment');

      if (!success) {
        throw new Error(TOUCH_ID_ERR_MSG[authErr]);
      }
    }

    dispatch(updatePeerPaymentRequest());

    try {
      const { data } = await postPeerPaymentUpdate({
        peerPaymentId,
        action: actionType,
      });

      if (!data.success) {
        toastError(data.message || 'Cannot process this transaction. Reloading...');
        dispatch(updatePeerPaymentError(data.message));
        return null;
      }

      const newPendingPayments = pendingPayments.filter((p) => p.id !== peerPaymentId);
      dispatch(updatePeerPaymentSuccess(newPendingPayments || []));

      if (actionType === PEER_PAYMENT_UPDATE_ACTIONS.SETTLE) {
        toastSuccess('Request paid!');
      } else if (actionType === PEER_PAYMENT_UPDATE_ACTIONS.DECLINE) {
        toastSuccess('Request declined.');
      } else {
        toastSuccess('Request cancelled.');
      }
    } catch (err) {
      toastError(err.message || 'Cannot process this transaction. Reloading...');
      dispatch(updatePeerPaymentError(err.message));
      return null;
    }

    dispatch(fetchPeerPayments());
    dispatch(fetchWallet());
    return null;
  };
