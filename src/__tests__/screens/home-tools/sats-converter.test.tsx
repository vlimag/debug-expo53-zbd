import * as React from 'react';

// Constants
import { themes } from '../../../theme/themes';

// Screens
import { renderWithProviders as render } from '../../../../.jest/store';
import { RootState } from '../../../types/redux';
import { SatsConverterScreen } from '../../../screens';
import { SATS_CONVERTER_SCREEN_WRAPPER } from '../../../constants/tests';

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
describe('Sats Converter Screen Tests', () => {
  test('Component renders', async () => {
    const component = <SatsConverterScreen />;
    const { findByTestId } = render(component, { preloadedState: initialState });
    const wrapperView = await findByTestId(SATS_CONVERTER_SCREEN_WRAPPER);
    expect(wrapperView).toBeDefined();
  });
});
