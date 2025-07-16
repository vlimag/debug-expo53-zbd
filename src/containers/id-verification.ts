/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { IdVerificationBox } from '../screens/id-verification';
import { patchUser } from '../actions/patch-user';
import { fetchUser } from '../actions/user';
import {
  fetchIdVerificationProvider,
  fetchIdVerificationStatus,
  setIdVerificationPassbaseProcessing,
} from '../actions/id-verification';
import type { Dispatch, RootState } from '../types/redux';
import type { PatchUserPayloadType } from '../types/account/user';

const mapStateToProps = (state: RootState) => ({
  account: state.account,
  theme: state.theme,
  idVerification: state.idVerification,
});

// Containers are DEPRECATED
const mapDispatchToProps: any = (dispatch: Dispatch) => ({
  patchUser: (userData: PatchUserPayloadType) => dispatch(patchUser(userData)),
  fetchUser: () => dispatch(fetchUser()),
  fetchIdVerificationProvider: () => dispatch(fetchIdVerificationProvider()),
  fetchIdVerificationStatus: () => dispatch(fetchIdVerificationStatus()),
  setIdVerificationPassbaseProcessing: (authKey: string) => dispatch(setIdVerificationPassbaseProcessing(authKey)),
});

export const IdVerificationBoxContainer: any = connect(mapStateToProps, mapDispatchToProps)(IdVerificationBox);
