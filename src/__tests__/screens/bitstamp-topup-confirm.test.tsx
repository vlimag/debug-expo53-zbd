import * as React from 'react';

// Constants
import { themes } from '../../theme/themes';
import { BITSTAMP_TOPUP_CONFIRM_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { BitstampTopupConfirmScreen } from '../../screens/bitstamp-topup-confirm';
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Bitstamp topup confirm Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <BitstampTopupConfirmScreen
        navigation={{}}
        fiat={{
          data: {},
        }}
        bitstamp={{
          user: {
            availableQuotas: 0,
          },
        }}
        account={{}}
        topUpBitstampAccount={jest.fn()}
        theme={{
          colors: themes.light,
        }}
        route={{
          params: {},
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(BITSTAMP_TOPUP_CONFIRM_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
