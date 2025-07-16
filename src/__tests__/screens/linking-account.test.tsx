import * as React from 'react';

// Constants
import { LINKING_ACCOUNT_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { LinkingAccountScreen } from '../../screens/linking-account';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Linking Account Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <LinkingAccountScreen
        route={{
          params: {},
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(LINKING_ACCOUNT_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
