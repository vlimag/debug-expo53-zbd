/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { TransactionListItem } from '../components/transaction-list-item';
import type { RootState } from '../types/redux';

const mapStateToProps = (state: RootState) => ({
  peerPayment: state.peerPayment,
  account: state.account,
  theme: state.theme,
});

export const TransactionListItemContainer: any = connect(mapStateToProps, null)(TransactionListItem);
