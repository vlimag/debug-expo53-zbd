import React from 'react';
// Test utils
import { renderWithProviders } from '../../../.jest/store';

// Components
import { BottomTabNavigator } from '../../router/bottom-tab-navigator';

// Providers
import { TapResearchProvider } from '../../providers/tap-research-provider';

jest.setTimeout(30000);
describe('BottomTabNavigator', () => {
  it('renders without crashing', async () => {
    renderWithProviders(
      <TapResearchProvider apiToken="test" userIdentifier="test">
        <BottomTabNavigator />
      </TapResearchProvider>
    );
  });
});
