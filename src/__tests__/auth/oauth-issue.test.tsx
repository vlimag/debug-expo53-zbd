import React from 'react';
// Test utils
import { fireEvent } from '@testing-library/react-native';
import { renderWithProviders } from '../../../.jest/store';

// Components
import { OauthIssueScreen } from '../../screens/auth/oauth-issue';
// Router
import * as navigationServices from '../../router/navigation-service';

// Constants
import { LOGIN_ROUTE } from '../../constants/routes';
// Test utils
import { waitFor } from '../../../.jest/wait-for-override';

jest.setTimeout(30000);
const mockNavigate = jest.fn(() => {});
const navigation = {
  navigate: mockNavigate,
  goBack: jest.fn(),
};
const navigateSpy = jest.spyOn(navigationServices, 'navigate');
describe('OauthIssueScreen', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(<OauthIssueScreen navigation={navigation} />);
    expect(getByText('UNABLE TO SIGN IN')).toBeDefined();
    const button = getByText('Sign in with email');
    expect(button).toBeDefined();
    fireEvent.press(button);
    await waitFor(() => expect(navigateSpy).toHaveBeenCalledWith(LOGIN_ROUTE));
  });
});
