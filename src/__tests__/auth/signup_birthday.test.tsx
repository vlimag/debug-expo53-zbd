import * as React from 'react';

// jest
import { renderWithProviders } from '../../../.jest/store';

// Constants
import { AUTH_SET_BIRTHDAY_WRAPPER } from '../../constants/tests';

// Screens
import { SignUpBirthday } from '../../screens/auth/signup_birthday';

jest.setTimeout(30000);
describe('Auth Birthday Screen Tests', () => {
  test('Component renders', async () => {
    const { findByTestId } = renderWithProviders(
      <SignUpBirthday onChange={() => {}} handleSubmit={() => {}} date={new Date()} />
    );
    const wrapperView = await findByTestId(AUTH_SET_BIRTHDAY_WRAPPER);
    expect(wrapperView).toBeDefined();
  });
});
