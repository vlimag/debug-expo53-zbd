/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { TwoFactorAuthVerifyScreen } from '../screens/two-factor-auth-verify';
import { disableTwoFactorAuth } from '../actions/two-factor-auth';
import type { Dispatch, RootState } from '../types/redux';

const mapStateToProps = (state: RootState) => ({
  account: state.account,
  theme: state.theme,
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  validate2FAToken: (token: string) => dispatch(disableTwoFactorAuth(token)),
});

export const TwoFactorDisableContainer: any = connect(mapStateToProps, mapDispatchToProps)(TwoFactorAuthVerifyScreen);
