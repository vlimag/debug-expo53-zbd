import * as React from 'react';
import { render } from '@testing-library/react-native';
import { AUTH_EMAIL_SIGNUP_INPUT } from '../../constants/tests';
import { SignUpInput } from '../../screens/auth/signup_email';

describe('Auth Signup Email Screen Tests', () => {
  test('Component renders', () => {
    const component = (
      <SignUpInput
        onChange={() => {}}
        handleSubmit={() => {}}
        value="test@email.com"
        isEmail
        inputProps={{
          testID: AUTH_EMAIL_SIGNUP_INPUT,
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = findByTestId(AUTH_EMAIL_SIGNUP_INPUT);
    expect(wrapperView).toBeDefined();
  });
});
