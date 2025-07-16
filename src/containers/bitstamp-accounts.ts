/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { BitstampAccountsScreen } from '../screens/bitstamp-accounts';
import { fetchBitstampUser } from '../actions/bitstamp';
import { fetchRecentBitstampTxs } from '../actions/fetch-transactions';
import type { Dispatch, RootState } from '../types/redux';
import { goToTransactionDetails } from '../actions/pageview';

const mapStateToProps = (state: RootState) => ({
  account: state.account,
  theme: state.theme,
  wallet: state.wallet,
  fiat: state.fiat,
  bitstamp: state.bitstamp,
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  fetchBitstampUser: () => dispatch(fetchBitstampUser()),
  fetchRecentBitstampTxs: () => dispatch(fetchRecentBitstampTxs()),
  goToTransactionDetails: (transaction) => dispatch(goToTransactionDetails(transaction)),
});

export const BitstampAccountsContainer: any = connect(mapStateToProps, mapDispatchToProps)(BitstampAccountsScreen);
