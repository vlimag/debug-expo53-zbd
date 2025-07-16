import * as React from 'react';

// Constants
import { CASHAPP_GUIDE_WRAPPER_ID } from '../../constants/tests';
// Screens
import { ThirdPartyCashoutGuide } from '../../screens/third-party-cashout-guide';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);

/* eslint-disable no-undef */
describe('Cash App Summary Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <ThirdPartyCashoutGuide
        route={{
          params: {
            partner: {},
          },
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(CASHAPP_GUIDE_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
