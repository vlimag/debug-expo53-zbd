import * as React from 'react';

// Constants
import { CONNECTED_APPS_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { ConnectedAppsScreen } from '../../screens/connected-apps';

// utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Connected Apps Screen Tests', () => {
  test('Component renders', async () => {
    const component = <ConnectedAppsScreen navigation={{}} />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(CONNECTED_APPS_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
