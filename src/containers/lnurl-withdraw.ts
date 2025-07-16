/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';

// Utils
import { navigate } from '../router/navigation-service';

// Screens
import { LNURLWithdrawScreen } from '../screens/lnurl-withdraw';

// Constants
import { PAYMENTS_ROUTE } from '../constants/routes';

// Actions
import { setKeyboardKind, setKeyboardPayload, resetKeyboardFormComplete } from '../actions/keyboard';
import { createInvoice } from '../actions/create-invoice';

// Types
import type { CreateInvoiceParams } from '../types/wallet/invoice';
import type { Dispatch, RootState } from '../types/redux';

// Selectors
import { selectCurrencyCode } from '../selectors/currency';
import { selectAccount } from '../selectors/account';
import { selectWalletStateConfig, selectWallet } from '../selectors/wallet';
import { selectTheme } from '../selectors/theme';

const mapStateToProps = (state: RootState) => ({
  keyboard: state.keyboard,
  currencyCode: selectCurrencyCode(state),
  account: selectAccount(state),
  wallet: selectWallet(state),
  theme: selectTheme(state),
  complianceConfig: selectWalletStateConfig(state),
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  createInvoice: (invoiceData: CreateInvoiceParams) => dispatch(createInvoice(invoiceData)),
  handleLoadCustomAmountPicker: (params: Record<string, any>) => {
    dispatch(setKeyboardKind(params.type));
    dispatch(setKeyboardPayload(params));
    navigate(PAYMENTS_ROUTE);
  },
  resetKeyboardForm: () => dispatch(resetKeyboardFormComplete()),
});

export const LNURLWithdrawContainer: any = connect(mapStateToProps, mapDispatchToProps)(LNURLWithdrawScreen);
