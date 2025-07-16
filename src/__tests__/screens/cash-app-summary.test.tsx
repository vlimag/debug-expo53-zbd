import * as React from 'react';

// Constants
import { CASHAPP_SUMMARY_WRAPPER_ID } from '../../constants/tests';

// Screens
import { CashAppDeposit } from '../../screens/deposits/cashapp-deposit';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);

/* eslint-disable no-undef */
describe('Cash App Summary Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <CashAppDeposit
        route={{
          params: {
            partner: {},
          },
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(CASHAPP_SUMMARY_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
