import * as React from 'react';

// Constants
import { MORE_SETTINGS_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { MoreSettingsScreen } from '../../screens/more-settings';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Connected App Details Screen Tests', () => {
  test('Component renders', async () => {
    const component = <MoreSettingsScreen />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(MORE_SETTINGS_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
