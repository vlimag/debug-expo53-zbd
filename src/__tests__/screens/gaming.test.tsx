import * as React from 'react';

// Constants
import { GAMING_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { Games } from '../../screens/main-tabs/games';

// Jest Utils
import { renderWithProviders } from '../../../.jest/store';

// Providers
import { TapResearchProvider } from '../../providers/tap-research-provider';

jest.setTimeout(30000);
describe('Gaming Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <TapResearchProvider apiToken="test" userIdentifier="test">
        <Games route={{}} navigation={{} as any} />
      </TapResearchProvider>
    );
    const { findByTestId } = renderWithProviders(component);
    const wrapperView = await findByTestId(GAMING_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
