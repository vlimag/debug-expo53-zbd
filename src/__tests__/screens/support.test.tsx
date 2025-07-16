import * as React from 'react';

// Constants
import { SUPPORT_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { SupportScreen } from '../../screens/support';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Support Screen Tests', () => {
  test('Component renders', async () => {
    const component = <SupportScreen />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(SUPPORT_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
