/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { VoucherDetailsScreen } from '../screens/voucher-details';
import { revokeVoucher } from '../actions/revoke-voucher';
import { selectCurrencyCode } from '../selectors/currency';
import type { Dispatch, RootState } from '../types/redux';
import type { RevokeVoucherParams } from '../types/wallet/voucher';

const mapStateToProps = (state: RootState) => ({
  theme: state.theme,
  appSetting: state.appSetting,
  currencyCode: selectCurrencyCode(state),
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  revokeVoucher: ({ code, walletId }: RevokeVoucherParams) =>
    dispatch(
      revokeVoucher({
        code,
        walletId,
      })
    ),
});

export const VoucherDetailsContainer: any = connect(mapStateToProps, mapDispatchToProps)(VoucherDetailsScreen);
