import * as React from 'react';

// Constants
import { themes } from '../../theme/themes';
import { LIGHTNING_LINKING_SCREEN_WRAPPER_ID } from '../../constants/tests';
// Screens
import { AccountLinkingVUScreen } from '../../screens/account-linking-vu';
import { renderWithProviders as render } from '../../../.jest/store';
import { RootState } from '../../types/redux';

jest.setTimeout(30000);
const initialState: Partial<RootState> = {
  theme: {
    colors: themes.light,
  },
  account: {
    data: {},
  },
  idVerification: {
    status: '',
  },
  peerPayment: {
    pendingPayments: [],
  },
  linkedAccounts: {
    userLinkedAddresses: [],
    suggestedPartnersTable: [],
    lightningProvidersTable: [],
  },
  wallet: {
    data: {},
  },
  keyboard: {
    amount: '100.0',
  },
};
describe('Account Linking Screen Tests', () => {
  test('Component renders', async () => {
    const component = <AccountLinkingVUScreen />;
    const { findByTestId } = render(component, { preloadedState: initialState });
    const wrapperView = await findByTestId(LIGHTNING_LINKING_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
