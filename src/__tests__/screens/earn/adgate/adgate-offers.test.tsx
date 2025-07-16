import * as React from 'react';

// Constants
import { ADGATE_OFFERS_SCREEN_WRAPPER_ID } from '../../../../constants/tests';

// Utils
import { renderWithProviders as render } from '../../../../../.jest/store';

// Screen
import { AdgateOffersScreen } from '../../../../screens';

jest.setTimeout(30000);
describe('Adgate Offers Screen Tests', () => {
  test('Component renders', async () => {
    const component = <AdgateOffersScreen route={{ params: { item: {} } }} />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(ADGATE_OFFERS_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
