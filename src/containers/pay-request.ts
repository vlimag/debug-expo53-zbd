/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { clearSelectedGif, clearSearchResultsGif } from '../actions/gifs';
import { createPeerPayments } from '../actions/create-peer-payment';
import { PayRequestScreen } from '../screens/pay-request';
import { createInvoice } from '../actions/create-invoice';
import { fetchUserSupportedAccounts } from '../actions/account-linking';
import {
  setPeerPaymentPageTitlePay,
  setPeerPaymentPageTitleRequest,
  setPeerPaymentDescription,
  clearPeerPaymentSearch,
} from '../actions/peer-payment';
import { clearSelectedLightningAddress, clearSearchedLightningAddress } from '../actions/lightning-address';

// Selectors
import { selectCurrencyCode } from '../selectors/currency';
import type { Dispatch, RootState } from '../types/redux';
import type { CreateInvoiceParams } from '../types/wallet/invoice';
import type { CreatePeerPaymentsType } from '../types/peer-payment';
import { goToPeerPaymentSendSuccessRoute } from '../actions/pageview';

const mapStateToProps = (state: RootState) => ({
  lightningAddress: state.lightningAddress,
  linkedAccounts: state.linkedAccounts,
  peerPayment: state.peerPayment,
  currencyCode: selectCurrencyCode(state),
  account: state.account,
  wallet: state.wallet,
  theme: state.theme,
  gifs: state.gifs,
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  createPeerPayments: (paymentType: string, items: CreatePeerPaymentsType) =>
    dispatch(createPeerPayments(paymentType, items)),
  setPeerPaymentDescription: (description: string) => dispatch(setPeerPaymentDescription(description)),
  setPeerPaymentPageTitlePay: () => dispatch(setPeerPaymentPageTitlePay()),
  setPeerPaymentPageTitleRequest: () => dispatch(setPeerPaymentPageTitleRequest()),
  createInvoice: (invoiceData: CreateInvoiceParams) => dispatch(createInvoice(invoiceData)),
  clearPeerPaymentSearch: () => dispatch(clearPeerPaymentSearch()),
  fetchUserSupportedAccounts: () => dispatch(fetchUserSupportedAccounts()),
  clearSelectedLightningAddress: () => dispatch(clearSelectedLightningAddress()),
  clearSearchedLightningAddress: () => dispatch(clearSearchedLightningAddress()),
  clearSelectedGif: () => dispatch(clearSelectedGif()),
  clearSearchResultsGif: () => dispatch(clearSearchResultsGif()),
  goToPeerPaymentSendSuccessRoute: () => dispatch(goToPeerPaymentSendSuccessRoute()),
});

export const PayRequestContainer: any = connect(mapStateToProps, mapDispatchToProps)(PayRequestScreen);
