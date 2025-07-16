import * as React from 'react';

// Constants
import { QUEST_DETAILS_ROUTE_WRAPPER_ID } from '../../../../constants/tests';

// Screens
import { QuestsDetailsScreen } from '../../../../screens';

// Utils
import { renderWithProviders as render } from '../../../../../.jest/store';

jest.setTimeout(30000);
describe('Quest Details Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <QuestsDetailsScreen
        route={{
          params: {
            offersData: {
              offer: {
                sessionId: 1,
                offerId: 1,
              },
            },
          },
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(QUEST_DETAILS_ROUTE_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
