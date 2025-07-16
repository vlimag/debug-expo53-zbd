import * as React from 'react';

// Constants
import { AUTH_SIGN_UP_FORMS_WRAPPER } from '../../constants/tests';
// Screens
import { SignUpForm } from '../../screens/auth/signup-form';
// Test utils
import { renderWithProviders } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Auth Login Screen Tests', () => {
  test('Component renders', async () => {
    const component = <SignUpForm route={{}} />;
    const { findByTestId } = renderWithProviders(component);
    const wrapperView = await findByTestId(AUTH_SIGN_UP_FORMS_WRAPPER);
    expect(wrapperView).toBeDefined();
  });
});
