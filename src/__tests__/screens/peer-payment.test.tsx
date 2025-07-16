import * as React from 'react';

// Constants
import { themes } from '../../theme/themes';
import { PEER_PAYMENT_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Screens
import { PeerPaymentScreen } from '../../screens/peer-payment';

// Utils
import { renderWithProviders as render } from '../../../.jest/store';

jest.setTimeout(30000);
describe('Peer Payment Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <PeerPaymentScreen
        peerPayment={{
          selectedUsers: [],
          searchUsers: [],
          recentUsers: [],
        }}
        lightningAddress={{
          selectedAddresses: [],
          searchResult: [],
        }}
        clearSearchedLightningAddress={() => {}}
        clearSelectedLightningAddress={() => {}}
        clearSearchedPeerUser={() => {}}
        theme={{
          colors: themes.light,
        }}
        fiat={{}}
        fetchPeerUsers={jest.fn()}
        fetchLightningAddress={jest.fn()}
        createPeerPayments={jest.fn()}
        fetchUsersByUserIds={jest.fn()}
        selectLightningAddress={jest.fn()}
        setPeerPaymentSearch={jest.fn()}
        setPeerPaymentSelectedUser={jest.fn()}
        removeSelectedLightningAddress={jest.fn()}
        account={{}}
        navigation={{}}
        route={{
          params: {},
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(PEER_PAYMENT_SCREEN_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
