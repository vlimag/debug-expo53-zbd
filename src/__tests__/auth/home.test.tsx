import * as React from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';

// Actions
import * as oauthActions from '../../actions/oauth';

// Screens
import { AuthHomeScreen } from '../../screens/auth/home';

// Constants
import {
  AUTH_EMAIL_LOGIN_BTN,
  AUTH_GOOGLE_BTN,
  AUTH_HOME_WRAPPER,
  AUTH_SIGNUP_WRAPPER_ID,
  AUTH_SIGN_UP_BTN,
  GO_TO_LOGIN_SCREEN_ID,
} from '../../constants/tests';
import { GOOGLE_TYPE } from '../../constants/auth';
import { LOGIN_ROUTE, WEB_VIEW_ROUTE } from '../../constants/routes';
import { AUTH_RISK_WARNING_BTN } from '../../../e2e/test/constants';

// Utils
import * as navigationServices from '../../router/navigation-service';

// Test utils
import { renderWithProviders } from '../../../.jest/store';
import { ZBD_RISK_WARNING } from '../../constants/app-links';

jest.setTimeout(30000);
describe('Auth Home Screen Tests', () => {
  test('Component renders', async () => {
    const { findByTestId } = renderWithProviders(<AuthHomeScreen route={{}} />);
    const wrapperView = await findByTestId(AUTH_HOME_WRAPPER);
    expect(wrapperView).toBeDefined();
  });
  test('Google Oauth button is clickable', async () => {
    const oauthSpy = jest.spyOn(oauthActions, 'oauth');
    const { findByTestId } = renderWithProviders(<AuthHomeScreen route={{}} />);
    const goToLoginBtn = await findByTestId(GO_TO_LOGIN_SCREEN_ID);
    fireEvent.press(goToLoginBtn);
    // Buttons are clickable and call expected actions
    const googleBtn = await findByTestId(AUTH_GOOGLE_BTN);
    expect(googleBtn).toBeDefined();
    fireEvent.press(googleBtn);
    await waitFor(() => expect(oauthSpy).toHaveBeenCalledWith({ oauthProvider: GOOGLE_TYPE, isLogin: true }));
  });
  test('Sign in with email button is clickable', async () => {
    const navigateSpy = jest.spyOn(navigationServices, 'navigate');
    const { findByTestId } = renderWithProviders(<AuthHomeScreen route={{}} />);
    const goToLoginBtn = await findByTestId(GO_TO_LOGIN_SCREEN_ID);
    expect(goToLoginBtn).toBeDefined();
    fireEvent.press(goToLoginBtn);
    const emailBtn = await findByTestId(AUTH_EMAIL_LOGIN_BTN);
    expect(emailBtn).toBeDefined();
    fireEvent.press(emailBtn);
    await waitFor(() => expect(navigateSpy).toHaveBeenCalledWith(LOGIN_ROUTE));
  });
  test('Navigates to create account route', async () => {
    const { findByTestId } = renderWithProviders(<AuthHomeScreen route={{}} />);
    const goToLoginBtn = await findByTestId(GO_TO_LOGIN_SCREEN_ID);
    fireEvent.press(goToLoginBtn);
    const signUpBtn = await findByTestId(AUTH_SIGN_UP_BTN);
    expect(signUpBtn).toBeDefined();
    fireEvent.press(signUpBtn);
    const signUpWrapper = await findByTestId(AUTH_SIGNUP_WRAPPER_ID);
    expect(signUpWrapper).toBeDefined();
  });
  test('Navigates to risk warning web view route', async () => {
    const navigateSpy = jest.spyOn(navigationServices, 'navigate');
    const { findByTestId } = renderWithProviders(<AuthHomeScreen route={{}} />);
    const goToLoginBtn = await findByTestId(GO_TO_LOGIN_SCREEN_ID);
    fireEvent.press(goToLoginBtn);
    const riskWarningBtn = await findByTestId(AUTH_RISK_WARNING_BTN);
    expect(riskWarningBtn).toBeDefined();
    fireEvent.press(riskWarningBtn);
    await waitFor(() => expect(navigateSpy).toHaveBeenCalledWith(WEB_VIEW_ROUTE, { uri: ZBD_RISK_WARNING }));
  });
});
