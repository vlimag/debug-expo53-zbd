/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { TwoFactorLoginScreen } from '../screens/two-factor-login';
import {
  validate2FAToken,
  resetValidate2FATokenErr,
  validate2FABackupCode,
  validate2FATokenError,
} from '../actions/two-factor-auth';
import type { RootState } from '../types/redux';

const mapStateToProps = (state: RootState) => ({
  account: state.account,
  theme: state.theme,
});

const mapDispatchToProps = {
  validate2FAToken,
  resetValidate2FATokenErr,
  validate2FABackupCode,
  validate2FATokenError,
};

export const TwoFactorLoginContainer: any = connect(mapStateToProps, mapDispatchToProps)(TwoFactorLoginScreen);
