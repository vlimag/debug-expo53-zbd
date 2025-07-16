import React from 'react';
import moment from 'moment';
// Test utils
import { renderWithProviders, initialAppState } from '../../../.jest/store';
import { setupStore } from '../../store';
import { waitFor } from '../../../.jest/wait-for-override';

// Components
import { InvoiceQRScreen } from '../../screens/invoice-qr';

// Constants
import { PAYMENT_RECEIVED_ROUTE } from '../../constants/routes';
// Router
import * as navigationServices from '../../router/navigation-service';

jest.setTimeout(30000);
const navigateSpy = jest.spyOn(navigationServices, 'navigate');
jest.mock('@react-native-clipboard/clipboard');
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
describe('InvoiceQRScreen', () => {
  it('renders without crashing', async () => {
    const route = {
      params: {
        invoice: undefined,
        amount: 1000,
        expiresAt: moment().format(),
        description: 'random description',
      },
    };
    const { getByText } = renderWithProviders(<InvoiceQRScreen route={route} />);
    expect(getByText('Scan to Pay')).toBeDefined();
    expect(getByText('Waiting for Payment')).toBeDefined();
    expect(getByText('1 satoshis')).toBeDefined();
    expect(getByText(route.params.description)).toBeDefined();
    expect(getByText('Copy')).toBeDefined();
    expect(getByText('Share')).toBeDefined();
  });
  it('redirectes to payment received screen upon payment received', async () => {
    const store = setupStore({
      ...initialAppState,
      wallet: {
        data: {},
      },
    });
    const route = {
      params: {
        invoice: 'test',
        amount: 1000,
        expiresAt: moment().format(),
        description: 'random description',
      },
    };
    renderWithProviders(<InvoiceQRScreen route={route} />, {
      store,
    });
    await waitFor(() => expect(navigateSpy).toHaveBeenCalledWith(PAYMENT_RECEIVED_ROUTE));
  });
});
