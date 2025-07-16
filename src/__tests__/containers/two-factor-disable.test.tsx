import React from 'react';
// Test utils
import { initialAppState, renderWithProviders } from '../../../.jest/store';
import { mockSuccessResponse } from '../../../.jest/mock-utils';
import { setupStore } from '../../store';

// Components
import { TwoFactorDisableContainer } from '../../containers/two-factor-disable';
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
      id: '',
      sessionId: '',
    },
  },
});
describe('TwoFactorDisableContainer', () => {
  it('renders without crashing', async () => {
    renderWithProviders(<TwoFactorDisableContainer navigation={navigation} />, {
      store,
    }); // TODO - this component actually renders TwoFactorAuthVerifyScreen??
  });
});
