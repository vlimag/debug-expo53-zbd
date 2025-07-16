import React from 'react';
import { fireEvent } from '@testing-library/react-native';
// Test utils
import { renderWithProviders } from '../../../.jest/store';
import { waitFor } from '../../../.jest/wait-for-override';

// Components
import { EarnSatsScreen } from '../../screens/earn-sats';

// Constants
import { HOME_ROUTE } from '../../constants/routes';
// Router
import * as navigationServices from '../../router/navigation-service';

jest.setTimeout(30000);
const navigateSpy = jest.spyOn(navigationServices, 'navigate');
jest.mock('react-native/Libraries/Image/Image', () => ({
  ...jest.requireActual('react-native/Libraries/Image/Image'),
  resolveAssetSource: () => ({
    width: 100,
    height: 100,
  }),
}));
describe('EarnSatsScreen', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(
      <EarnSatsScreen handleTrackStep={jest.fn()} onOnboardingFinished={jest.fn()} />
    );
    expect(getByText('How do I earn?')).toBeDefined();
    const readyToEarnButton = getByText('Start Earning!');
    fireEvent.press(readyToEarnButton);
    await waitFor(() => expect(navigateSpy).toHaveBeenCalledWith(HOME_ROUTE));
  });
});
