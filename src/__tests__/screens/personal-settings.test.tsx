import * as React from 'react';

// Constants
import { PERSONAL_SETTINGS_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { PersonalSettingsScreen } from '../../screens/personal-settings';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Personal Settings Screen Tests', () => {
  test('Component renders', async () => {
    const component = <PersonalSettingsScreen />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(PERSONAL_SETTINGS_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
