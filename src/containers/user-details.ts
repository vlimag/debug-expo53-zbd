/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connectActionSheet } from '@expo/react-native-action-sheet';
import { connect } from 'react-redux';
import { UserDetailsScreen } from '../screens/user-details';
import { fetchUserByGamertag } from '../actions/fetch-user-by-gamertag';
import { setKeyboardKind } from '../actions/keyboard';
import {
  setPeerPaymentPageTitlePay,
  setPeerPaymentPageTitleRequest,
  setPeerPaymentSelectedUser,
  clearPeerPaymentSearch,
} from '../actions/peer-payment';
import { fetchUserByGamertagInternal } from '../actions/fetch-user-by-gamertag-internal';
import { selectAccount } from '../selectors/account';
import { selectTheme } from '../selectors/theme';

// Types
import type { Dispatch, RootState } from '../types/redux';
import { UserType } from '../types/account/user';

const mapStateToProps = (state: RootState) => ({
  account: selectAccount(state),
  theme: selectTheme(state),
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  fetchUserByGamertag: (gamertag: string) => dispatch(fetchUserByGamertag(gamertag)),
  setKeyboardKind: (kind: string) => dispatch(setKeyboardKind(kind)),
  setPeerPaymentPageTitlePay: () => dispatch(setPeerPaymentPageTitlePay()),
  setPeerPaymentPageTitleRequest: () => dispatch(setPeerPaymentPageTitleRequest()),
  setPeerPaymentSelectedUser: (user: UserType) => dispatch(setPeerPaymentSelectedUser(user)),
  fetchUserByGamertagInternal: (gamertag: string) => dispatch(fetchUserByGamertagInternal(gamertag)),
  clearPeerPaymentSearch: () => dispatch(clearPeerPaymentSearch()),
});

export const UserDetailsContainer: any = connectActionSheet(
  connect(mapStateToProps, mapDispatchToProps)(UserDetailsScreen)
);
