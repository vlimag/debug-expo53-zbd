/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import moment from 'moment';

// Actions
import { fetchUsersByUserIds } from './fetch-users-by-user-ids';
import { fetchEntitiesById } from './fetch-entities-by-id';

// Services
import { getPeerPayments } from '../services/api';
import { localNotificationService } from '../services/notifications/local-notification-service';

// Constants
import {
  FETCH_PEER_PAYMENTS_SUCCESS,
  FETCH_PEER_PAYMENTS_REQUEST,
  FETCH_PEER_PAYMENTS_ERROR,
} from '../constants/actions';
import { PEER_PAYMENT_STATUS } from '../constants/peer-payment';

// Utils
import {
  getPeerPayExpireReminderFromLocalStorage,
  savePeerPayExpireReminderToLocalStorage,
} from '../utils/peer-payment';
import { zebe } from '../utils/zebe';

// Types
import type { Action, Dispatch, GetState, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';

const fetchPeerPaymentsError = (error: ErrorType): Action => ({
  type: FETCH_PEER_PAYMENTS_ERROR,
  payload: {
    error,
  },
});

const fetchPeerPaymentsRequest = (): Action => ({
  type: FETCH_PEER_PAYMENTS_REQUEST,
  payload: {},
});

const fetchPeerPaymentsSuccess = (data: Array<Record<string, any>>): Action => ({
  type: FETCH_PEER_PAYMENTS_SUCCESS,
  payload: data,
});

const handleExpiringRequests = async (pPayment: Record<string, any>) => {
  const hasExpireReminder = await getPeerPayExpireReminderFromLocalStorage(pPayment.id);
  const expireDate = moment(pPayment.createdAt).add(7, 'days');

  // if expire reminder doesnt exist
  // and still pending and expires within 24 hours
  if (
    !hasExpireReminder &&
    pPayment.status === PEER_PAYMENT_STATUS.PENDING &&
    expireDate.diff(moment(), 'hours') <= 24
  ) {
    // set expire reminder
    await savePeerPayExpireReminderToLocalStorage(pPayment.id);
    // show notification
    await localNotificationService.showNotification({
      title: 'Payment Request about to expire',
      body: 'Pending action is about to expire, click on the notification button to react.',
      data: {},
    });
  }
};

// This fetchs all pending peer payment requests
export const fetchPeerPayments = (): ThunkAction => async (dispatch: Dispatch, getState: GetState) => {
  const state = getState();
  dispatch(fetchPeerPaymentsRequest());
  const [err, result] = await zebe(getPeerPayments());

  if (err) {
    dispatch(fetchPeerPaymentsError(err));
  }

  if (result) {
    const { data } = result;
    const {
      account: { data: currentUser },
      peerPayment: { recentUsers },
    } = state;
    const pendingPayments = data.data || [];
    const fetchUserTxDetails = [];

    for (let i = 0; i < pendingPayments.length; i += 1) {
      const pPayment = pendingPayments[i];
      // eslint-disable-next-line no-await-in-loop
      await handleExpiringRequests(pPayment);

      const isSelf = (userId: string) => currentUser.id === userId;

      const userExistsInStore = recentUsers.filter((user) => counterpartyUserId === user.id).length;
      const counterpartyUserId = isSelf(pPayment.senderId) ? pPayment.receiverId : pPayment.senderId;

      if (!userExistsInStore) {
        fetchUserTxDetails.push(counterpartyUserId);
      }
    }

    if (fetchUserTxDetails.length > 0) {
      dispatch(fetchUsersByUserIds(fetchUserTxDetails));
      dispatch(fetchEntitiesById(fetchUserTxDetails));
    }

    dispatch(fetchPeerPaymentsSuccess(data.data || []));
    return data.data;
  }

  return null;
};
