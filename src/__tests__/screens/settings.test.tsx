import React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Screens
import { ProfileScreen } from '../../screens/profile';

// Store
import { setupStore } from '../../store';

// Mock Utils
import { renderWithProviders, initialAppState } from '../../../.jest/store';

// Services
import * as navigationServices from '../../router/navigation-service';

// Utils
import * as clipboardUtils from '../../utils/clipboard';

// Constants
import { AFFILIATE_ROUTE } from '../../constants/routes';
import { SETTINGS_AFFILIATE_WRAPPER_ID, PROFILE_SCREEN_WRAPPER_ID } from '../../constants/tests';

describe('ProfileScreen', () => {
  const initialState = {
    ...initialAppState,
    account: {
      ...initialAppState.account,
      data: {
        oauthType: 'default',
        username: 'testuser',
      },
    },
  };
  const store = setupStore(initialState);

  it('renders correctly', async () => {
    const { getByText, getByTestId } = renderWithProviders(<ProfileScreen />, { store });

    expect(getByTestId(PROFILE_SCREEN_WRAPPER_ID)).toBeDefined();
    expect(getByText('testuser')).toBeDefined();
    expect(getByText('Settings')).toBeDefined();
    expect(getByText('Support')).toBeDefined();
  });

  it('handles username click and copies to clipboard', async () => {
    const saveToClipboardMock = jest.spyOn(clipboardUtils, 'saveToClipboard');
    const { getByText } = renderWithProviders(<ProfileScreen />, { store });

    const usernameElement = getByText('testuser');
    fireEvent.press(usernameElement);

    expect(saveToClipboardMock).toHaveBeenCalledWith('testuser@zbd.gg', 'Copied to clipboard');
  });

  it('navigates to affiliate route when "Friends of ZBD" image is pressed', async () => {
    const navigateMock = jest.spyOn(navigationServices, 'navigate');
    const { getByTestId } = renderWithProviders(<ProfileScreen />, { store });

    const affiliateImage = getByTestId(SETTINGS_AFFILIATE_WRAPPER_ID);
    fireEvent.press(affiliateImage);

    expect(navigateMock).toHaveBeenCalledWith(AFFILIATE_ROUTE);
  });
});
