/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { BitstampTopupConfirmScreen } from '../screens/bitstamp-topup-confirm';
import { topUpBitstampAccount } from '../actions/bitstamp';
import type { Dispatch, RootState } from '../types/redux';

const mapStateToProps = (state: RootState) => ({
  fiat: state.fiat,
  keyboard: state.keyboard,
  account: state.account,
  theme: state.theme,
  bitstamp: state.bitstamp,
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  topUpBitstampAccount: (amount: number) => dispatch(topUpBitstampAccount(amount)),
});

export const BitstampTopupConfirmContainer: any = connect(
  mapStateToProps,
  mapDispatchToProps
)(BitstampTopupConfirmScreen);
