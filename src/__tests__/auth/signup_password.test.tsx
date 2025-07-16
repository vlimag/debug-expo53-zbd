import * as React from 'react';
import { AUTH_PASSWORD_SIGNUP_INPUT } from '../../constants/tests';
import { SignUpPassword } from '../../screens/auth/signup_password';
import { renderWithProviders } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Auth Login Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <SignUpPassword
        setStep={() => {}}
        setPassword={() => {}}
        password=""
        emailTaken={false}
        passwordValidation={() => {}}
        setPasswordValidation={() => {}}
        loading={false}
        email=""
        signUp={() => {}}
      />
    );
    const { findByTestId } = renderWithProviders(component);
    const wrapperView = await findByTestId(AUTH_PASSWORD_SIGNUP_INPUT);
    expect(wrapperView).toBeDefined();
  });
});
