import * as React from 'react';

// Constants
import { REDEEM_VOUCHERS_SCREEN_WRAPPER_ID } from '../../constants/tests';
// Screens
import { RedeemVoucherScreen } from '../../screens/voucher-redeem';
// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Redeem Voucher Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <RedeemVoucherScreen
        route={{
          params: {
            game: {},
          },
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(REDEEM_VOUCHERS_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
