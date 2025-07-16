import React from 'react';
import { fireEvent } from '@testing-library/react-native';
// Test utils
import { renderWithProviders } from '../../../.jest/store';
import { mockSuccessResponse } from '../../../.jest/mock-utils';
import { waitFor } from '../../../.jest/wait-for-override';

// Components
import { TwoFactorAuthVerifyContainer } from '../../containers/two-factor-auth-verify';
// Router
import * as navigationServices from '../../router/navigation-service';
// API
import * as API from '../../services/api';

// Utils
import * as ToastUtils from '../../utils/toast';

jest.setTimeout(30000);
const toastSpy = jest.spyOn(ToastUtils, 'toastError');
const navigateSpy = jest.spyOn(navigationServices, 'navigate');
const postEnableTwoFactorSpy = jest.spyOn(API, 'postEnableTwoFactor').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      isValid: true,
    },
  })
);
jest.spyOn(API, 'get2FABackupCode').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      codes: ['abc'],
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
describe('TwoFactorAuthVerifyContainer', () => {
  it('renders without crashing', async () => {
    const { getByText, getByPlaceholderText } = renderWithProviders(<TwoFactorAuthVerifyContainer />);
    const input = getByPlaceholderText('000000');
    expect(input).toBeDefined();
    const submitButton = getByText('Submit Token');
    expect(submitButton).toBeDefined();
  });
  it('navigates on user entering correct code', async () => {
    const { getByText, getByPlaceholderText, getByDisplayValue } = renderWithProviders(
      <TwoFactorAuthVerifyContainer />
    );
    const input = getByPlaceholderText('000000');
    fireEvent.changeText(input, '123456');
    await waitFor(() => expect(getByDisplayValue('123456')).toBeDefined());
    const submitButton = getByText('Submit Token');
    fireEvent.press(submitButton);
    await waitFor(() => expect(navigateSpy).toHaveBeenCalled());
  });
  it('shows error on user entering incorrect code', async () => {
    postEnableTwoFactorSpy.mockImplementation(() =>
      mockSuccessResponse({
        data: {
          isValid: false,
        },
      })
    );
    const { getByText, getByPlaceholderText, getByDisplayValue } = renderWithProviders(
      <TwoFactorAuthVerifyContainer />
    );
    const input = getByPlaceholderText('000000');
    fireEvent.changeText(input, '123456');
    await waitFor(() => expect(getByDisplayValue('123456')).toBeDefined());
    const submitButton = getByText('Submit Token');
    fireEvent.press(submitButton);
    await waitFor(() =>
      expect(toastSpy).toHaveBeenCalledWith('Invalid Token.\nPlease try again or click Enter backup code.')
    );
  });
});
