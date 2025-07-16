import React from 'react';
// Test utils
import { fireEvent } from '@testing-library/react-native';
import { renderWithProviders } from '../../../.jest/store';

// Components
import { LoginFailScreen } from '../../screens/auth/login-fail';
// Router
import * as navigationServices from '../../router/navigation-service';

// Constants
import { AUTH_HOME_ROUTE } from '../../constants/routes';

const mockNavigate = jest.fn(() => {});
const navigation = {
  navigate: mockNavigate,
  goBack: jest.fn(),
};
const navigateSpy = jest.spyOn(navigationServices, 'navigate');
describe('LoginFailScreen', () => {
  it('renders without crashing', () => {
    const { getByText } = renderWithProviders(<LoginFailScreen navigation={navigation} />);
    expect(getByText('UNABLE TO LOGIN')).toBeDefined();
    const button = getByText('Return Home');
    expect(button).toBeDefined();
    fireEvent.press(button);
    expect(navigateSpy).toHaveBeenCalledWith(AUTH_HOME_ROUTE);
  });
});
