/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { BitstampTopUpScreen } from '../screens/bitstamp-topup';
import type { RootState } from '../types/redux';

const mapStateToProps = (state: RootState) => ({
  account: state.account,
  theme: state.theme,
  wallet: state.wallet,
  fiat: state.fiat,
  bitstamp: state.bitstamp,
});

export const BitstampTopUpContainer: any = connect(mapStateToProps, null)(BitstampTopUpScreen);
