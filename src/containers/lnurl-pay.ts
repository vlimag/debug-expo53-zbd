/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';

// Selectors
import { selectCurrencyCode } from '../selectors/currency';
import { selectWalletStateConfig } from '../selectors/wallet';

// Utils
import { navigate } from '../router/navigation-service';

// Screens
import { LNURLPayScreen } from '../screens/lnurl-pay';

// Constants
import { PAYMENTS_ROUTE } from '../constants/routes';

// Actions
import { payInvoice } from '../actions/pay-invoice';
import { setKeyboardKind, setKeyboardPayload, resetKeyboardFormComplete } from '../actions/keyboard';

// Types
import type { Dispatch, RootState } from '../types/redux';
import type { PayInvoiceParams } from '../types/wallet/invoice';

const mapStateToProps = (state: RootState) => ({
  keyboard: state.keyboard,
  account: state.account,
  wallet: state.wallet,
  theme: state.theme,
  fiat: state.fiat,
  invoice: state.invoice,
  settings: state.settings,
  currencyCode: selectCurrencyCode(state),
  complianceConfig: selectWalletStateConfig(state),
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  payInvoice: (invoiceData: PayInvoiceParams) => dispatch(payInvoice(invoiceData)),
  handleLoadCustomAmountPicker: (params: Record<string, any>) => {
    dispatch(setKeyboardKind(params.type));
    dispatch(setKeyboardPayload(params));
    navigate(PAYMENTS_ROUTE);
  },
  resetKeyboardForm: () => dispatch(resetKeyboardFormComplete()),
});

export const LNURLPayContainer: any = connect(mapStateToProps, mapDispatchToProps)(LNURLPayScreen);
