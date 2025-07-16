import * as React from 'react';

// Constants
import { CURRENT_LIMITS_SCREEN_WRAPPER_ID } from '../../constants/tests';
// Screens
import { CurrentLimitsScreen } from '../../screens/current-limits';
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Current Limits Screen Tests', () => {
  test('Component renders', async () => {
    const component = <CurrentLimitsScreen />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(CURRENT_LIMITS_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
