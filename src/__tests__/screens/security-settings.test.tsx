import * as React from 'react';

// Constants
import { themes } from '../../theme/themes';
import { SECURITY_SETTINGS_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { SecuritySettingsScreen } from '../../screens/security-settings';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
const initialState = {
  theme: {
    colors: themes.light,
  },
  appSetting: {},
  account: {
    data: {},
  },
  idVerification: {
    status: '',
  },
  peerPayment: {
    pendingPayments: [],
  },
  nostr: {
    lastChats: [],
  },
  wallet: {
    data: {},
  },
  games: {
    redirection: {},
    all: {
      results: [],
    },
  },
  keyboard: {
    amount: '100.0',
  },
};
describe('Security Settings Screen Tests', () => {
  test('Component renders', async () => {
    const component = <SecuritySettingsScreen />;
    // @ts-ignore
    const { findByTestId } = render(component, { initialState });
    const wrapperView = await findByTestId(SECURITY_SETTINGS_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
