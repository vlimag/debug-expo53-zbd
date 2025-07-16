/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { TwoFactorAuthScreen } from '../screens/two-factor-auth';
import { createTwoFactorAuth } from '../actions/two-factor-auth';
import type { Dispatch, RootState } from '../types/redux';

const mapStateToProps = (state: RootState) => ({
  dataUrl: state.account.twoFactorAuth.dataUrl,
  totpKey: state.account.twoFactorAuth.totpKey,
  account: state.account,
  theme: state.theme,
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  createTwoFactorAuth: () => dispatch(createTwoFactorAuth()),
});

export const TwoFactorAuthContainer: any = connect(mapStateToProps, mapDispatchToProps)(TwoFactorAuthScreen);
