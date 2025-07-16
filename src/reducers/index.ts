/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { combineReducers } from 'redux';
import { fiatReducer } from './fiat';
import { gifsReducer } from './gifs';
import { gamesReducer } from './games';
import { zbdggReducer } from './zbdgg';
import { themeReducer } from './theme';
import { walletReducer } from './wallet';
import { pollsReducer } from './polls';
import { plaidReducer } from './plaid';
import { invoiceReducer } from './invoice';
import { settingsReducer } from './settings';
import { applovinReducer } from './applovin';
import { accountReducer } from './account';
import { voucherReducer } from './voucher';
import { bitstampReducer } from './bitstamp';
import { keyboardReducer } from './keyboard';
import { complianceReducer } from './compliance';
import { appSettingReducer } from './app-setting';
import { peerPaymentReducer } from './peer-payment';
import { deeplinkingReducer } from './deeplinking';
import { inAppBottomSheetReducer } from './in-app-bottom-sheet';
import { connectedAppsReducer } from './connected-apps';
import { linkedAccountsReducer } from './linked-accounts';
import { idVerificationReducer } from './id-verification';
import { lightningAddressReducer } from './lightning-address';
import { systemNotificationsReducer } from './system-notifications';
import { timeLeftCardManagerReducer } from './time-left-card-manager';
import { networkManagerReducer } from './network-manager';
import { eventsReducer } from './events';
import { appHealthReducer } from './health';
import { fingerprintReducer } from './fingerprint';
import { appReducer } from './app';

export const rootReducer: any = combineReducers({
  fiat: fiatReducer,
  gifs: gifsReducer,
  games: gamesReducer,
  polls: pollsReducer,
  zbdgg: zbdggReducer,
  theme: themeReducer,
  plaid: plaidReducer,
  wallet: walletReducer,
  invoice: invoiceReducer,
  account: accountReducer,
  voucher: voucherReducer,
  health: appHealthReducer,
  keyboard: keyboardReducer,
  bitstamp: bitstampReducer,
  settings: settingsReducer,
  applovin: applovinReducer,
  compliance: complianceReducer,
  appSetting: appSettingReducer,
  peerPayment: peerPaymentReducer,
  deeplinking: deeplinkingReducer,
  connectedApps: connectedAppsReducer,
  idVerification: idVerificationReducer,
  linkedAccounts: linkedAccountsReducer,
  inAppBottomSheet: inAppBottomSheetReducer,
  lightningAddress: lightningAddressReducer,
  systemNotifications: systemNotificationsReducer,
  timeLeftCardManager: timeLeftCardManagerReducer,
  networkManager: networkManagerReducer,
  events: eventsReducer,
  fingerprint: fingerprintReducer,
  app: appReducer,
});
