import * as React from 'react';

// Constants
import { themes } from '../../theme/themes';
import { APPLICATION_INFO_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { ApplicationInfoScreen } from '../../screens/application-info';
import { renderWithProviders as render } from '../../../.jest/store';

// Types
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
  settings: {
    settings: {},
  },
  keyboard: {
    amount: '100.0',
  },
};
describe('Application Info Screen Tests', () => {
  test('Component renders', async () => {
    const component = <ApplicationInfoScreen />;
    const { findByTestId } = render(component, { preloadedState: initialState });
    const wrapperView = await findByTestId(APPLICATION_INFO_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
