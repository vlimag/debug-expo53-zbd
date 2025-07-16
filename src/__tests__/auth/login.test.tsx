import * as React from 'react';
import { fireEvent } from '@testing-library/react-native';
// Test utils
import { waitFor } from '../../../.jest/wait-for-override';

// Constants
import {
  AUTH_BTN_SUBMIT_FORM,
  AUTH_INPUT_EMAIL,
  AUTH_INPUT_PASSWORD,
  AUTH_LOGIN_SCREEN_CONTAINER,
  AUTH_SIGN_IN_FORGOT_PASS,
} from '../../constants/tests';
import { FORGOT_PASSWORD_ROUTE } from '../../constants/routes';

// Actions
import * as loginActions from '../../actions/login';

// Utils
import * as navigationServices from '../../router/navigation-service';
// Screens
import { LoginScreen } from '../../screens/auth/login';

// utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);

/* eslint-disable no-undef */
describe('Auth Login Screen Tests', () => {
  test('Component renders', async () => {
    const component = <LoginScreen route={{}} />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(AUTH_LOGIN_SCREEN_CONTAINER);
    expect(wrapperView).toBeDefined();
  });
  test('Fields are enabled, button is clickable', async () => {
    const loginSpy = jest.spyOn(loginActions, 'login');
    const component = <LoginScreen route={{}} />;
    const { findByTestId } = render(component);
    // Buttons are clickable / editable and call expected actions
    const emailInput = await findByTestId(AUTH_INPUT_EMAIL);
    expect(emailInput).toBeDefined();
    fireEvent.changeText(emailInput, 'example@example.com');
    const passwordInput = await findByTestId(AUTH_INPUT_PASSWORD);
    expect(passwordInput).toBeDefined();
    fireEvent.changeText(passwordInput, 'Password123');
    const submitBtn = await findByTestId(AUTH_BTN_SUBMIT_FORM);
    fireEvent.press(submitBtn);
    await waitFor(() =>
      expect(loginSpy).toHaveBeenCalledWith({
        email: 'example@example.com',
        password: 'Password123',
      })
    );
  });
  test('Navigates to Recover Password Screen', async () => {
    const navigateSpy = jest.spyOn(navigationServices, 'navigate');
    const component = <LoginScreen route={{}} />;
    const { findByTestId } = render(component);
    const forgotPassBtn = await findByTestId(AUTH_SIGN_IN_FORGOT_PASS);
    expect(forgotPassBtn).toBeDefined();
    fireEvent.press(forgotPassBtn);
    expect(navigateSpy).toHaveBeenCalledWith(FORGOT_PASSWORD_ROUTE);
  });
});
