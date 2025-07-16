import * as React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Constants
import { AUTH_NAVBAR_BTN } from '../../constants/tests';

// Screens
import { AuthNavbar } from '../../screens/auth/auth-navbar';

// Test utils
import { waitFor } from '../../../.jest/wait-for-override';
import { renderWithProviders } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Auth Navbar Tests', () => {
  test('Component renders and works as expected', async () => {
    const onBack = jest.fn();
    const component = <AuthNavbar onBack={onBack} />;
    const { findByTestId } = renderWithProviders(component);
    const goBackBtn = await findByTestId(AUTH_NAVBAR_BTN);
    expect(goBackBtn).toBeDefined();
    fireEvent.press(goBackBtn);
    await waitFor(() => expect(onBack).toHaveBeenCalled());
  });
});
