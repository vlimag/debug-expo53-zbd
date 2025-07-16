import * as React from 'react';

// Constants
import { CURRENCIES_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { GeoListScreen } from '../../screens/geo-list';

// Jest Utils
import { renderWithProviders } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Currency Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <GeoListScreen
        navigation={{}}
        route={{
          params: {},
        }}
      />
    );
    const { findByTestId } = renderWithProviders(component);
    const wrapperView = await findByTestId(CURRENCIES_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
