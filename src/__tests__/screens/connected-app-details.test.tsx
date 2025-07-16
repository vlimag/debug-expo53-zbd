import * as React from 'react';

// Constants
import { CONNECTED_APPS_DETAILS_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { ConnectedAppDetailsScreen } from '../../screens/connected-app-details';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Connected App Details Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <ConnectedAppDetailsScreen
        navigation={{}}
        route={{
          params: {
            game: {},
          },
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(CONNECTED_APPS_DETAILS_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
