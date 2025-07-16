/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import { connect } from 'react-redux';
import type { RootState } from '../types/redux';
import { selectTheme } from '../selectors/theme';
import { ScreenWrapper } from '../components/screenWrapper';

const mapStateToProps = (state: RootState) => ({
  theme: selectTheme(state),
});

export const ScreenWrapperContainer: any = connect(mapStateToProps)(ScreenWrapper);
