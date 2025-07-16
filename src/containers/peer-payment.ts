/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { fetchUsersByUserIds } from '../actions/fetch-users-by-user-ids';
import { fetchPeerUsers } from '../actions/fetch-peer-payment-user';
import { PeerPaymentScreen } from '../screens/peer-payment';
import {
  fetchLightningAddress,
  selectLightningAddress,
  clearSearchedLightningAddress,
  clearSelectedLightningAddress,
  removeSelectedLightningAddress,
} from '../actions/lightning-address';
import { setPeerPaymentSearch, clearSearchedPeerUser, setPeerPaymentSelectedUser } from '../actions/peer-payment';

// Types
import { UserType } from '../types/account/user';
import type { Dispatch, RootState } from '../types/redux';

const mapStateToProps = (state: RootState) => ({
  lightningAddress: state.lightningAddress,
  peerPayment: state.peerPayment,
  account: state.account,
  wallet: state.wallet,
  theme: state.theme,
  fiat: state.fiat,
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  fetchPeerUsers: (term: string) => dispatch(fetchPeerUsers(term)),
  fetchLightningAddress: (term: string) => dispatch(fetchLightningAddress(term)),
  clearSearchedPeerUser: () => dispatch(clearSearchedPeerUser()),
  clearSearchedLightningAddress: () => dispatch(clearSearchedLightningAddress()),
  clearSelectedLightningAddress: () => dispatch(clearSelectedLightningAddress()),
  setPeerPaymentSearch: (searchString: string) => dispatch(setPeerPaymentSearch(searchString)),
  setPeerPaymentSelectedUser: (user: UserType) => dispatch(setPeerPaymentSelectedUser(user)),
  selectLightningAddress: (lightningAddress: Record<string, any>) => dispatch(selectLightningAddress(lightningAddress)),
  removeSelectedLightningAddress: (lightningAddress: Record<string, any>) =>
    dispatch(removeSelectedLightningAddress(lightningAddress)),
  fetchUsersByUserIds: (userIds: Array<string>) => dispatch(fetchUsersByUserIds(userIds)),
});

export const PeerPaymentScreenContainer: any = connect(mapStateToProps, mapDispatchToProps)(PeerPaymentScreen);
