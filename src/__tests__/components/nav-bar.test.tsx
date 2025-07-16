/* eslint-env jest */
import React from 'react';
import { Provider } from 'react-redux';
import configureMockStore from 'redux-mock-store';
import { View } from 'react-native';
import { ThemeProvider } from 'styled-components/native';
import { render } from '@testing-library/react-native';
import { NAVBAR_WRAPPER_ID } from '../../constants/tests';
import { themes } from '../../theme/themes';
import { NavBar } from '../../components/nav-bar';

jest.setTimeout(30000);
const mockStore = configureMockStore();
const store = mockStore({
  inAppBottomSheet: {
    component: () => <View />,
  },
  theme: {
    colors: themes.light,
  },
  appSetting: {},
  idVerification: {
    status: '',
  },
  peerPayment: {
    pendingPayments: [],
  },
  linkedAccounts: {
    userLinkedAddresses: [],
    suggestedPartnersTable: [],
    lightningProvidersTable: [],
  },
  wallet: {
    data: {},
  },
  settings: {
    settings: {},
  },
  games: {
    redirection: {},
    all: {
      results: [],
    },
  },
  keyboard: {
    amount: '100.0',
  },
  gifs: {},
  account: {
    deviceLocation: '',
    data: {},
  },
});
describe('NavBar Component', () => {
  test('Component renders fine', () => {
    const component = (
      <Provider store={store}>
        <ThemeProvider theme={store.getState().theme}>
          <NavBar
            theme={{
              colors: themes.light,
            }}
            account={{
              data: {},
            }}
          />
        </ThemeProvider>
      </Provider>
    );
    const { getByTestId } = render(component);
    const wrapper = getByTestId(NAVBAR_WRAPPER_ID);
    expect(wrapper).toBeDefined();
  });
});
