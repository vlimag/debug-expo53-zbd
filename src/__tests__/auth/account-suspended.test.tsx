import React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Screens
import { AccountSuspendedScreen } from '../../screens/auth/account-suspended';

// Mock Utils
import { renderWithProviders } from '../../../.jest/store';

// Services
import * as navigationServices from '../../router/navigation-service';

// Constants
import { SUPPORT_MENU } from '../../constants/routes';

jest.mock('../../router/navigation-service', () => ({
  navigate: jest.fn(),
}));

jest.mock('../../hooks/useAndroidBackButton', () => ({
  useAndroidBackButton: jest.fn(),
}));

describe('AccountSuspendedScreen', () => {
  it('renders correctly', () => {
    const { getByText } = renderWithProviders(<AccountSuspendedScreen />);

    expect(getByText('Account Issue Detected')).toBeDefined();
    expect(
      getByText(
        'We actively monitor the ZBD app and have found an issue with your account. Please reach out to customer service for more details.'
      )
    ).toBeDefined();
    expect(getByText('Contact Support')).toBeDefined();
  });

  it('navigates to support menu when button is pressed', () => {
    const { getByText } = renderWithProviders(<AccountSuspendedScreen />);
    const button = getByText('Contact Support');

    fireEvent.press(button);

    expect(navigationServices.navigate).toHaveBeenCalledWith(SUPPORT_MENU);
  });
});
