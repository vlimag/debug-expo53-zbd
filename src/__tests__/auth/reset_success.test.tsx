import * as React from 'react';
import configureMockStore from 'redux-mock-store';
import { AUTH_PASSWORD_RESET_SUCCESS } from '../../constants/tests';
import { ResetSuccessScreen } from '../../screens';
import { renderWithProviders } from '../../../.jest/store';

jest.setTimeout(30000);

/* eslint-disable no-undef */
const mockStore = configureMockStore();
const store = mockStore({
  theme: {
    colors: {},
  },
  appSetting: {},
  account: {
    data: {},
  },
  peerPayment: {
    pendingPayments: [],
  },
  nostr: {
    lastChats: [],
  },
});
describe('Auth Login Screen Tests', () => {
  test('Component renders', async () => {
    const component = <ResetSuccessScreen navigation={{}} />;
    const { findByTestId } = renderWithProviders(component, { store });
    const wrapperView = await findByTestId(AUTH_PASSWORD_RESET_SUCCESS);
    expect(wrapperView).toBeDefined();
  });
});
