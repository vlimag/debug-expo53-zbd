import * as React from 'react';

// Constants
import { themes } from '../../theme/themes';
import { PAY_REQUEST_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { PayRequestScreen } from '../../screens/pay-request';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Pay Request Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <PayRequestScreen
        peerPayment={{
          selectedUsers: [],
        }}
        lightningAddress={{
          selectedAddresses: [],
        }}
        gifs={{}}
        currencyCode="USD"
        wallet={{ data: { balance: 0 } }}
        clearSearchedLightningAddress={() => {}}
        clearSelectedLightningAddress={() => {}}
        clearPeerPaymentSearch={() => {}}
        clearSearchResultsGif={() => {}}
        clearSelectedGif={() => {}}
        theme={{
          colors: themes.light,
        }}
        account={{ data: { id: 1 } }}
        navigation={{}}
        route={{
          params: {},
        }}
        createInvoice={jest.fn()}
        createPeerPayments={jest.fn()}
        setPeerPaymentDescription={jest.fn()}
        goToPeerPaymentSendSuccessRoute={jest.fn()}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(PAY_REQUEST_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
