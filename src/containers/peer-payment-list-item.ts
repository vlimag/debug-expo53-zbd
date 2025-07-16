/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { PeerPaymentListItem } from '../components/peer-payment-list-item';
import { updatePeerPayments } from '../actions/update-peer-payment';
import type { Dispatch, RootState } from '../types/redux';

const mapStateToProps = (state: RootState) => ({
  theme: state.theme,
  account: state.account,
  peerPayment: state.peerPayment,
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  updatePeerPayments: (peerPaymentId: string, actionType: string) =>
    dispatch(updatePeerPayments(peerPaymentId, actionType)),
});

export const PeerPaymentListItemContainer: any = connect(mapStateToProps, mapDispatchToProps)(PeerPaymentListItem);
