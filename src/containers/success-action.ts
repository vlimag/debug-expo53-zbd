/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { SuccessActionScreen } from '../screens/success-action';
import { fetchWallet } from '../actions/fetch-wallet';
import { fetchUser } from '../actions/user';
import { resetKeyboardData, resetKeyboardFormComplete } from '../actions/keyboard';
import type { Dispatch, RootState } from '../types/redux';
import { setHasRenderedScreen } from '../actions/events';

const mapStateToProps = (state: RootState) => ({
  account: state.account,
  theme: state.theme,
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  fetchUser: () => dispatch(fetchUser()),
  resetKeyboardData: () => dispatch(resetKeyboardData()),
  setHasRenderedScreen: () => dispatch(setHasRenderedScreen()),
  resetKeyboardForm: () => dispatch(resetKeyboardFormComplete()),
  fetchWallet: () => dispatch(fetchWallet()),
});

export const SuccessActionContainer: any = connect(mapStateToProps, mapDispatchToProps)(SuccessActionScreen);
