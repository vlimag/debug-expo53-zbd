/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { fetchUser } from '../actions/user';
import { fetchBTCUSD } from '../actions/fiat-price';
import { payInvoice } from '../actions/pay-invoice';
import { probeInvoice } from '../actions/probe-invoice';
import { ConfirmGiftPurchase } from '../components/cash-out/confirm-purchase';
import type { RootState } from '../types/redux';
import { clearBottomSheet } from '../actions/in-app-bottom-sheet';
import { bitrefillPurchaseAnalytics } from '../actions/mixpanel-specifics';

const mapStateToProps = (state: RootState) => ({
  invoice: state.invoice,
  account: state.account,
  wallet: state.wallet,
  theme: state.theme,
  fiat: state.fiat,
});

const mapDispatchToProps = {
  fetchUser,
  fetchBTCUSD,
  probeInvoice,
  payInvoice,
  clearBottomSheet,
  bitrefillPurchaseAnalytics,
};

export const ConfirmGiftPurchaseContainer: any = connect(mapStateToProps, mapDispatchToProps)(ConfirmGiftPurchase);
