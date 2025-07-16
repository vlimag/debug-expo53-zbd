import * as React from 'react';

// Constants
import { ZBD_OFFERS_QUESTS_ROUTE_WRAPPER_ID } from '../../../../constants/tests';

// Screens
import { QuestsScreen } from '../../../../screens';

// Utils
import { renderWithProviders as render } from '../../../../../.jest/store';

jest.setTimeout(30000);
describe('Quests Screen Tests', () => {
  test('Component renders', async () => {
    const component = <QuestsScreen />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(ZBD_OFFERS_QUESTS_ROUTE_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
