import * as React from 'react';

// Constants
import { themes } from '../../theme/themes';
import { BITSTAMP_TOPUP_SCREEN_WRAPPER_ID } from '../../constants/tests';
// Screens
import { BitstampTopUpScreen } from '../../screens/bitstamp-topup';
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
  peerPayment: {
    pendingPayments: [],
  },
  wallet: {
    data: {},
  },
  keyboard: {
    amount: '100.0',
  },
};
describe('Bitstamp topup Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <BitstampTopUpScreen
        navigation={{}}
        fiat={{
          data: {},
        }}
        account={{}}
        bitstamp={{
          user: {
            availableQuotas: 0,
          },
        }}
        theme={{
          colors: themes.light,
        }}
      />
    );
    const { findByTestId } = render(component, { preloadedState: initialState });
    const wrapperView = await findByTestId(BITSTAMP_TOPUP_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
