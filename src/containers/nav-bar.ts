/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import { setSystemNotificationsSeen } from '../actions/system-notifications';
import { NavBar } from '../components/nav-bar';
import { selectAccount } from '../selectors/account';
import { selectSystemNotifications } from '../selectors/system-notifications';
import { selectTheme } from '../selectors/theme';
import { selectPeerPaymentHasPendingActions } from '../selectors/peer-payment';

const mapStateToProps = createStructuredSelector({
  account: selectAccount,
  systemNotifications: selectSystemNotifications,
  theme: selectTheme,
  hasPendingActions: selectPeerPaymentHasPendingActions,
});
const mapDispatchToProps = {
  setSystemNotificationsSeen,
};

export const NavBarContainer: any = connect(mapStateToProps, mapDispatchToProps)(NavBar);
