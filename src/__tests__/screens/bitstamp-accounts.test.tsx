import * as React from 'react';

// Constants
import { themes } from '../../theme/themes';
import { BITSTAMP_ACCOUNTS_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { BitstampAccountsScreen } from '../../screens/bitstamp-accounts';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Bitnob Denied Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <BitstampAccountsScreen
        navigation={{}}
        fiat={{
          data: {},
        }}
        bitstamp={{
          user: {
            availableQuotas: 0,
          },
        }}
        wallet={{
          data: {
            btsTransactions: [],
          },
        }}
        account={{}}
        theme={{
          colors: themes.light,
        }}
        fetchBitstampUser={jest.fn()}
        fetchRecentBitstampTxs={jest.fn()}
        goToTransactionDetails={jest.fn()}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(BITSTAMP_ACCOUNTS_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
