/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { CreateVoucherScreen } from '../screens/voucher-create';
import { createVoucher } from '../actions/create-voucher';
import type { Dispatch, RootState } from '../types/redux';
import type { CreateVoucherParams } from '../types/wallet/voucher';

const mapStateToProps = (state: RootState) => ({
  account: state.account,
  voucher: state.voucher,
  wallet: state.wallet,
  theme: state.theme,
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  createVoucher: (voucherData: CreateVoucherParams) => dispatch(createVoucher(voucherData)),
});

export const CreateVoucherContainer: any = connect(mapStateToProps, mapDispatchToProps)(CreateVoucherScreen);
