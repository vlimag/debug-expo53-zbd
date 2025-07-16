import { createSelector } from 'reselect';
import { RootState } from '../types/redux';
import { selectAccountUserId } from './account';

export const selectPeerPayment = (state: RootState) => state.peerPayment;

export const selectPeerPaymentPendingPayments = createSelector(selectPeerPayment, (state) => state.pendingPayments);

export const selectPeerPaymentHasPendingActions = createSelector(
  [selectPeerPaymentPendingPayments, selectAccountUserId],
  (pendingPayments, userId) => pendingPayments.some((action) => action.creatorId !== userId)
);
