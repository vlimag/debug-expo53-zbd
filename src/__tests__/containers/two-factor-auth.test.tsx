import React from 'react';
// Test utils
import { fireEvent } from '@testing-library/react-native';
import { initialAppState, renderWithProviders } from '../../../.jest/store';
import { mockSuccessResponse } from '../../../.jest/mock-utils';
import { setupStore } from '../../store';
import { waitFor } from '../../../.jest/wait-for-override';

// Components
import { TwoFactorAuthContainer } from '../../containers/two-factor-auth';

// Constants
import { TWO_FACTOR_AUTH_VERIFY_ROUTE } from '../../constants/routes';
// API
import * as API from '../../services/api';

jest.setTimeout(30000);
const mockNavigate = jest.fn(() => {});
const navigation = {
  navigate: mockNavigate,
};
jest.spyOn(API, 'postTwoFactorAuth').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      data: {
        dataUrl: '',
        totpKey: '',
      },
      token: '',
    },
  })
);
const store = setupStore({
  ...initialAppState,
  account: {
    ...initialAppState.account,
    twoFactorAuth: {
      dataUrl: '',
      totpKey: '',
    },
  },
});
describe('TwoFactorAuthContainer', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(<TwoFactorAuthContainer navigation={navigation} />, {
      store,
    });
    expect(getByText('Two-Factor'));
    expect(
      getByText(
        'Scan QR Code above with an Authenticator app to continue. You can manually enter the code below as well.'
      )
    );
    expect(getByText('Copy To Clipboard'));
    const button = getByText('Next');
    expect(button).toBeDefined();
    fireEvent.press(button);
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith(TWO_FACTOR_AUTH_VERIFY_ROUTE));
  });
});
