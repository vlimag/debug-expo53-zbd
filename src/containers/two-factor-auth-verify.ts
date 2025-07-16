/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { TwoFactorAuthVerifyScreen } from '../screens/two-factor-auth-verify';
import { validate2FAToken } from '../actions/two-factor-auth';
import type { Dispatch, RootState } from '../types/redux';

const mapStateToProps = (state: RootState) => ({
  account: state.account,
  theme: state.theme,
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  validate2FAToken: (token: string, isSetting2FA: boolean = false, user: Record<string, any>) =>
    dispatch(validate2FAToken(token, isSetting2FA, user)),
});

export const TwoFactorAuthVerifyContainer: any = connect(
  mapStateToProps,
  mapDispatchToProps
)(TwoFactorAuthVerifyScreen);
