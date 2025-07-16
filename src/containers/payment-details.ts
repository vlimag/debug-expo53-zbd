/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { PaymentDetailsScreen } from '../screens/payment-details';
import { fetchUser } from '../actions/user';
import { payInvoice } from '../actions/pay-invoice';
import { probeInvoice } from '../actions/probe-invoice';
import type { Dispatch, RootState } from '../types/redux';
import type { PayInvoiceParams, ProbeInvoiceParams } from '../types/wallet/invoice';

// Selectors
import { selectCurrencyCode } from '../selectors/currency';
import { selectInvoice } from '../selectors/invoice';
import { selectAccount } from '../selectors/account';
import { selectWallet, selectWalletStateConfig } from '../selectors/wallet';
import { selectTheme } from '../selectors/theme';

const mapStateToProps = (state: RootState) => ({
  invoice: selectInvoice(state),
  account: selectAccount(state),
  wallet: selectWallet(state),
  theme: selectTheme(state),
  currencyCode: selectCurrencyCode(state),
  complianceConfig: selectWalletStateConfig(state),
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  fetchUser: () => dispatch(fetchUser()),
  probeInvoice: (invoiceData: ProbeInvoiceParams) => dispatch(probeInvoice(invoiceData)),
  payInvoice: (invoiceData: PayInvoiceParams) => dispatch(payInvoice(invoiceData)),
});

export const PaymentDetailsContainer: any = connect(mapStateToProps, mapDispatchToProps)(PaymentDetailsScreen);
