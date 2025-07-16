import * as React from 'react';

// Constants
import { CASHOUT_RADIAL_WRAPPER_ID } from '../../constants/tests';

// Screens
import { RadialSliderScreen } from '../../screens/cashout-radial';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);

/* eslint-disable no-undef */
describe('Withdraw Radial Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <RadialSliderScreen
        route={{
          params: {
            partner: {},
          },
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(CASHOUT_RADIAL_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
