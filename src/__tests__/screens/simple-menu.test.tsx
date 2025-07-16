import * as React from 'react';

// Constants
import { SIMPLE_MENU_SCREEN_WRAPPER_ID } from '../../constants/tests';
// Screens
import { SimpleMenuScreen } from '../../screens/simple-menu';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Simple Menu Screen Tests', () => {
  test('Component renders', async () => {
    const component = <SimpleMenuScreen route={{}} clickSettingsMenuItem={() => {}} />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(SIMPLE_MENU_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
