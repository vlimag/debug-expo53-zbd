import React from 'react';
import { fireEvent } from '@testing-library/react-native';
// Test utils
import { initialAppState, renderWithProviders } from '../../../.jest/store';
import { mockSuccessResponse } from '../../../.jest/mock-utils';
import { setupStore } from '../../store';
import { waitFor } from '../../../.jest/wait-for-override';

// Components
import { TwoFactorLoginContainer } from '../../containers/two-factor-login';

// Constants
import { HOME_ROUTE } from '../../constants/routes';
// API
import * as API from '../../services/api';
// Router
import * as navigationServices from '../../router/navigation-service';

jest.setTimeout(30000);
jest.mock('react-native-push-notification', () => ({
  __esModule: true,
  default: {
    checkPermissions: jest.fn((cb) =>
      cb({
        alert: true,
      })
    ),
  },
}));
const navigateSpy = jest.spyOn(navigationServices, 'navigate');
jest.mock('../../services/appsflyer');
jest.mock('@sparkfabrik/react-native-idfa-aaid');
jest.mock('../../utils/analytics');
jest.mock('@react-native-firebase/analytics');
jest.mock('../../services/firebase-events');
jest.spyOn(API, 'get2FABackupCode').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      codes: ['abc'],
    },
  })
);
jest.spyOn(API, 'postTwoFactorValidate').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      isValid: true,
    },
  })
);
jest.spyOn(API, 'getUser').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      token: 'asd',
      id: '123',
      isEmailVerified: false,
      isIdVerified: false,
      username: 'none',
      userWalletId: 'wallet id',
    },
  })
);
jest.spyOn(API, 'getUserV2').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      token: 'asd',
      id: '123',
      isEmailVerified: false,
      isIdVerified: false,
      username: 'none',
      userWalletId: 'wallet id',
    },
  })
);
jest.spyOn(API, 'getWallet').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      token: 'asd',
      id: '123',
      isEmailVerified: false,
      isIdVerified: false,
      username: 'none',
      userWalletId: 'wallet id',
    },
  })
);
jest.spyOn(API, 'validate2FABackupCode').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      isValid: true,
      token: '',
    },
    success: true,
    message: '',
  })
);
const store = setupStore({
  ...initialAppState,
  account: {
    ...initialAppState.account,
    twoFactorAuth: {
      id: '',
      sessionId: '',
    },
  },
});
describe('TwoFactorLoginContainer', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(
      <TwoFactorLoginContainer
        route={{
          params: {
            user: {},
          },
        }}
      />,
      {
        store,
      }
    );
    expect(getByText('Authenticate'));
    expect(getByText('Please enter the token from your\nAuthenticator application to login.'));
    expect(getByText('Enter backup code'));
    const submitButton = getByText('Submit');
    expect(submitButton).toBeDefined();
  });
  it('authenticates and navigates to Home', async () => {
    const { getByText, getByPlaceholderText, getByDisplayValue } = renderWithProviders(
      <TwoFactorLoginContainer
        route={{
          params: {
            user: {
              id: '123',
            },
          },
        }}
      />,
      {
        store,
      }
    );
    const submitButton = getByText('Submit');
    const input = getByPlaceholderText('000000');
    fireEvent.changeText(input, '123456');
    await waitFor(() => expect(getByDisplayValue('123456')).toBeDefined());
    fireEvent.press(submitButton);
    await waitFor(() => expect(navigateSpy).toHaveBeenCalledWith(HOME_ROUTE));
  });
  it('toggles to backup code', async () => {
    const { getByText } = renderWithProviders(
      <TwoFactorLoginContainer
        route={{
          params: {
            user: {},
          },
        }}
      />,
      {
        store,
      }
    );
    const toggleButton = getByText('Enter backup code');
    expect(toggleButton).toBeDefined();
    fireEvent.press(toggleButton);
    await waitFor(() => expect(getByText('Use Backup\nCode')).toBeDefined());
    expect(getByText('Please enter your 10 character backup\ncode to restore your account.')).toBeDefined();
    expect(getByText('Enter 2FA Token instead'));
  });
  it('restores acccount and navigates to home', async () => {
    const { getByText, getByPlaceholderText, getByDisplayValue } = renderWithProviders(
      <TwoFactorLoginContainer
        route={{
          params: {
            user: {},
          },
        }}
      />,
      {
        store,
      }
    );
    const toggleButton = getByText('Enter backup code');
    fireEvent.press(toggleButton);
    const input = getByPlaceholderText('ABCDE12345');
    fireEvent.changeText(input, 'ABCDE12345');
    await waitFor(() => expect(getByDisplayValue('ABCDE12345')).toBeDefined());
    const submitButton = getByText('Submit');
    fireEvent.press(submitButton);
    await waitFor(() => expect(navigateSpy).toHaveBeenCalledWith(HOME_ROUTE));
  });
});
