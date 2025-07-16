/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import BigNumber from 'bignumber.js';
import { goBack } from '../router/navigation-service';
import { PaymentsScreen } from '../screens/payments';
import { satToMsat } from '../utils/amounts';
import {
  clearPeerPaymentSearch,
  setPeerPaymentPageTitlePay,
  setPeerPaymentPageTitleRequest,
} from '../actions/peer-payment';
import {
  resetKeyboardData,
  setKeyboardAmount,
  toggleKeyboardUnit,
  deleteKeyboardAmount,
  setKeyboardFormComplete,
  resetKeyboardFormComplete,
} from '../actions/keyboard';
import { clickPaymentRequest } from '../actions/pageview';
import type { Dispatch, RootState } from '../types/redux';

// Selectors
import { selectCurrencyCode } from '../selectors/currency';

const mapStateToProps = (state: RootState) => ({
  theme: state.theme,
  wallet: state.wallet,
  account: state.account,
  keyboard: state.keyboard,
  currencyCode: selectCurrencyCode(state),
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  handlePayRequestKeyboardSubmit: (amount: string, minAmount: string, maxAmount: string) => {
    // convert from sats to msats
    const bnAmountMsats = satToMsat(amount);
    // BigNumber
    const bnAmount = new BigNumber(bnAmountMsats);
    const bnMinAmount = new BigNumber(minAmount);
    const bnMaxAmount = new BigNumber(maxAmount);
    // Checks
    const isZero = bnAmount.isEqualTo(0);
    const isGreaterThanMin = bnAmount.isGreaterThanOrEqualTo(bnMinAmount);
    const isLessThanMax = bnAmount.isLessThanOrEqualTo(bnMaxAmount);

    if (isGreaterThanMin && isLessThanMax && !isZero) {
      dispatch(setKeyboardFormComplete());
      goBack();
    } else {
      return {
        shake: true,
      };
    }
  },
  handleWithdrawRequestKeyboardSubmit: (amount: string, minAmount: string, maxAmount: string) => {
    // convert from sats to msats
    const bnAmountMsats = satToMsat(amount);
    // BigNumber
    const bnAmount = new BigNumber(bnAmountMsats);
    const bnMinAmount = new BigNumber(minAmount);
    const bnMaxAmount = new BigNumber(maxAmount);
    // Checks
    const isZero = bnAmount.isEqualTo(0);
    const isGreaterThanMin = bnAmount.isGreaterThanOrEqualTo(bnMinAmount);
    const isLessThanMax = bnAmount.isLessThanOrEqualTo(bnMaxAmount);

    if (isGreaterThanMin && isLessThanMax && !isZero) {
      dispatch(setKeyboardFormComplete());
      goBack();
    } else {
      return {
        shake: true,
      };
    }
  },
  clearPeerPaymentSearch: () => dispatch(clearPeerPaymentSearch()),
  resetKeyboardData: () => dispatch(resetKeyboardData()),
  toggleKeyboardUnit: () => dispatch(toggleKeyboardUnit()),
  deleteKeyboardAmount: () => dispatch(deleteKeyboardAmount()),
  setKeyboardAmount: (n: string) => dispatch(setKeyboardAmount(n)),
  resetKeyboardFormStatus: () => dispatch(resetKeyboardFormComplete()),
  setPeerPaymentPageTitlePay: () => dispatch(setPeerPaymentPageTitlePay()),
  setPeerPaymentPageTitleRequest: () => dispatch(setPeerPaymentPageTitleRequest()),
  clickPaymentRequest: () => dispatch(clickPaymentRequest()),
});

export const PaymentsContainer: any = connect(mapStateToProps, mapDispatchToProps)(PaymentsScreen);
