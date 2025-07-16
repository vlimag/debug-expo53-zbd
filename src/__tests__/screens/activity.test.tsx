import * as React from 'react';

// Constants
import { ACTIVITY_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { ActivityScreen } from '../../screens/activity';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Nostr Notification Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <ActivityScreen
        navigation={{}}
        route={{
          params: {},
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(ACTIVITY_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
