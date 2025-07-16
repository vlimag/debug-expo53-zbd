import * as React from 'react';
import { AUTH_RESET_PASS_WRAPPER } from '../../constants/tests';
import { ForgotPasswordScreen } from '../../screens/forgot-password';
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);

/* eslint-disable no-undef */
describe('Reset Pass Screen Tests', () => {
  test('Component renders', async () => {
    const component = <ForgotPasswordScreen />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(AUTH_RESET_PASS_WRAPPER);
    expect(wrapperView).toBeDefined();
  });
});
