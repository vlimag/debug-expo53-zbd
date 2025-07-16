import * as React from 'react';

// Constants
import { WEBVIEW_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { WebViewScreen } from '../../screens/web-view';

// Jest Utils
import { renderWithProviders } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Webview Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <WebViewScreen
        route={{
          params: {},
        }}
      />
    );
    const { findByTestId } = renderWithProviders(component);
    const wrapperView = await findByTestId(WEBVIEW_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
