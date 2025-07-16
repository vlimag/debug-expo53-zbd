import * as React from 'react';

// Constants
import { VOUCHERS_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { VouchersScreen } from '../../screens/vouchers';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Vouchers Screen Tests', () => {
  test('Component renders', async () => {
    const component = <VouchersScreen navigation={{}} />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(VOUCHERS_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
