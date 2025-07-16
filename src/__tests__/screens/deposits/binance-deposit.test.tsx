import React from 'react';
// Test utils
import { fireEvent } from '@testing-library/react-native';
import moment from 'moment';
import { initialAppState, renderWithProviders } from '../../../../.jest/store';
import { mockSuccessResponse } from '../../../../.jest/mock-utils';
import { setupStore } from '../../../store';
import { waitFor } from '../../../../.jest/wait-for-override';

// Components
import { BinanceDeposit } from '../../../screens/deposits/binance-deposit';
// API
import * as API from '../../../services/api';
// Router
import * as navigationServices from '../../../router/navigation-service';

jest.setTimeout(30000);
const navigateSpy = jest.spyOn(navigationServices, 'navigate');
const onCloseWebsocket = jest.fn();

// create a fake websocket to mock the one used in the Charge component
// eslint-disable-next-line no-unused-vars
function FakeWebsocket(this: { onmessage?: (data: { data: string }) => void; close: () => void }) {
  this.onmessage = undefined;
  this.close = onCloseWebsocket;
  // trigger 'onmessage' with data so the Charge components reacts to it as it the invoice had been paid
  setTimeout(() => {
    this.onmessage?.({
      data: '{"type":"INT_WS_PAYMENT_SUCCESS","data":{"confirmedAt":1,"invoice":"test"}}',
    });
  }, 200);
}

// @ts-ignore
global.WebSocket = jest.fn().mockImplementation(FakeWebsocket);
jest.spyOn(API, 'postCreateInvoice').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      amount: '1000',
      invoiceRequest: 'test',
      description: 'invoice description',
      expiresAt: moment().format(),
    },
  })
);
// 1 sats
const selectedValue = '1000';
jest.spyOn(API, 'getMsatsToCurrency').mockImplementation(() =>
  mockSuccessResponse({
    data: {
      preferredCurrencyAmount: 1,
    },
  })
);
const store = setupStore({
  ...initialAppState,
  wallet: {
    ...initialAppState.wallet,
    data: {
      transactions: [],
    },
  },
});
describe('BinanceDeposit', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(
      <BinanceDeposit
        route={{
          params: {
            selectedValue,
          },
        }}
      />,
      {
        store,
      }
    );
    expect(getByText('Cancel')).toBeDefined();
    await waitFor(() => expect(getByText('1')).toBeDefined());
    await waitFor(() => expect(navigateSpy).toHaveBeenCalled());
  });
  it('renders Deposit invoice on toggling the switch', async () => {
    const { getByText } = renderWithProviders(
      <BinanceDeposit
        route={{
          params: {
            selectedValue,
          },
        }}
      />,
      {
        store,
      }
    );
    await waitFor(() => expect(getByText('1')).toBeDefined());
    const button = getByText('View QR Code');
    expect(button).toBeDefined();
    fireEvent.press(button);
    await waitFor(() => expect(getByText('Guide')).toBeDefined());
    expect(getByText('$1.00')).toBeDefined();
  });
});
