import * as React from 'react';

// Constants
import { EARN_SCREEN_WRAPPER } from '../../../e2e/test/constants';

// Screens
import { EarnScreen } from '../../screens/main-tabs/earn';

// Test utils
import { renderWithProviders } from '../../../.jest/store';

// Providers
import { TapResearchProvider } from '../../providers/tap-research-provider';

jest.setTimeout(30000);
describe('Earn Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <TapResearchProvider apiToken="test" userIdentifier="test">
        <EarnScreen
          navigation={{}}
          route={{
            params: {},
          }}
        />
      </TapResearchProvider>
    );
    const { findByTestId } = renderWithProviders(component);
    const wrapperView = await findByTestId(EARN_SCREEN_WRAPPER);
    expect(wrapperView).toBeDefined();
  });
});
