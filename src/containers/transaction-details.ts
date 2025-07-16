/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { TransactionDetailsScreen } from '../screens/transaction-details';
import { fetchVoucherByTxId } from '../actions/fetch-vouchers';
import type { Dispatch, RootState } from '../types/redux';

const mapStateToProps = (state: RootState) => ({
  account: state.account,
  wallet: state.wallet,
  voucher: state.voucher,
  theme: state.theme,
  appSetting: state.appSetting,
  peerPayment: state.peerPayment,
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  fetchVoucherByTxId: (txId: string, txType: string) => dispatch(fetchVoucherByTxId(txId, txType)),
});

export const TransactionDetailsContainer: any = connect(mapStateToProps, mapDispatchToProps)(TransactionDetailsScreen);
