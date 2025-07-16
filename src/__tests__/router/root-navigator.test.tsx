import React from 'react';
// Test utils
import { renderWithProviders } from '../../../.jest/store';

// Components
import { RootNavigator } from '../../router/root-navigator';

jest.setTimeout(30000);
describe('RootNavigator', () => {
  it('renders without crashing', async () => {
    renderWithProviders(<RootNavigator />);
  });
});
