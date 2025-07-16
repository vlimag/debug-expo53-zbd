import * as React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Actions
import * as emailVerificationActions from '../../actions/email-verification';
import * as logoutActions from '../../actions/logout';
// Screens
import { VerifyEmail } from '../../screens/verify-email';
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);

jest.mock('mixpanel-react-native', () => {
  return {
    Mixpanel: jest.fn().mockImplementation(() => {
      return {
        init: jest.fn(),
        reset: jest.fn(),
        track: jest.fn(),
      };
    }),
  };
});
describe('Verify Email Screen Tests', () => {
  test('Component renders', async () => {
    const component = <VerifyEmail />;
    const { getByText } = render(component);
    const headerText = await getByText('Confirm Your\nEmail');
    expect(headerText).toBeDefined();
  });
  test('Resend confirmation code and Start Over links are working', async () => {
    const sendEmailVerificationSpy = jest.spyOn(emailVerificationActions, 'sendEmailVerification');
    const logoutSpy = jest.spyOn(logoutActions, 'logout');
    const component = <VerifyEmail />;
    const { getByText } = render(component);
    const resendLink = await getByText('Resend confirmation code');
    fireEvent.press(resendLink);
    expect(sendEmailVerificationSpy).toHaveBeenCalled();
    const startOverLink = await getByText('Start Over →');
    fireEvent.press(startOverLink);
    expect(logoutSpy).toHaveBeenCalled();
  });
});
