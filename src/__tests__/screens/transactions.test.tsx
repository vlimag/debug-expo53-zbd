import React from 'react';

// Components
import { TransactionsScreen } from '../../screens/transactions';
// Test utils
import { renderWithProviders, initialAppState } from '../../../.jest/store';
import { mockSuccessResponse } from '../../../.jest/mock-utils';
import { setupStore } from '../../store';
import { waitFor } from '../../../.jest/wait-for-override';
// API
import * as API from '../../services/api';
import * as FiatAPI from '../../services/fiat-api';

jest.setTimeout(30000);
const apiSpyGetTransactions = jest.spyOn(API, 'getTransactions');
const apiSpyGetBtcUsd = jest.spyOn(FiatAPI, 'getBTCUSD');
const initialState = {
  ...initialAppState,
  account: {
    ...initialAppState.account,
    data: {
      claimedBy: null,
      consumerId: null,
      createdAt: '2023-09-05T20:56:33.862Z',
      devSandboxWalletId: null,
      devWalletId: null,
      email: 'criszebedee2@hotmail.com',
      entities: [],
      hasFinishedTutorialDashboard: false,
      hasFinishedTutorialMobile: false,
      id: '83b5e69d-63dd-4e2c-ac2d-a29a91fc3a46',
      image: null,
      is2faEnabled: false,
      isAdmin: false,
      isEmailVerified: true,
      isFeatureBrowserExtensionEnabled: true,
      isFeatureDiscordBotEnabled: true,
      isFeatureStreamerExtensionEnabled: true,
      isFeatureTelegramBotEnabled: true,
      isFeatureTwitchExtensionEnabled: false,
      isIdVerified: false,
      isPublicPayPageEnabled: true,
      name: 'cristiano martins',
      oauthId: null,
      oauthType: null,
      pin: null,
      publicBio: 'Welcome to my zbd.gg page!',
      publicStaticCharge:
        'lnurl1dp68gurn8ghj7ctsdyh85etzv4jx2efwd9hj7a3s9aex2ut4v4ehgttnw3shg6tr943ksctjvajhxtecv3jkxd348quz6e3s89jj6dp4v3sj6c33vyuj6dry8yexywfjxver2ctp052dax',
      shouldReceiveEmail: false,
      shouldReceiveNotifications: true,
      social: {},
      status: 'active',
      totpSecret: null,
      uniqueDeviceId: null,
      updatedAt: '2023-09-05T20:59:30.925Z',
      usedInvitationCode: 'mobilewallet52cb3941afa3fa1cc869cbeta',
      userType: 'normal',
      userWalletId: '9a582a97-b78f-4d91-b70e-069c1f82d5ba',
      username: 'csmartins',
    },
  },
};
const store = setupStore(initialState);
describe('TransactionsScreen', () => {
  it('renders without crashing', async () => {
    const { getByText } = renderWithProviders(<TransactionsScreen />);
    expect(getByText('No Transactions')).toBeDefined();
  });
  it('renders the transactions', async () => {
    const tx = {
      preferredCurrencyAmount: 0.026186235,
      amount: '100000',
      createdAt: '2023-09-12T14:40:32.241Z',
      description: 'Daily Poll payout!',
      fee: null,
      flow: 'TRANSACTION_FLOW_CREDIT',
      id: '3bff8f80-719a-4b3f-ba9c-e065bb7610fe',
      invoiceExpiresAt: '1970-01-01T00:00:00.000Z',
      invoiceRequest: null,
      peerPaymentComment: 'Daily Poll payout!',
      peerPaymentCounterpartyId: 'da0f1af7-d52c-49f8-bacc-4c5d939f8799',
      peerPaymentImage: null,
      staticChargeComment: null,
      staticChargeId: null,
      status: 'TRANSACTION_STATUS_COMPLETED',
      type: 'TRANSACTION_TYPE_PEER_PAYMENT',
    };
    apiSpyGetTransactions.mockImplementation(() =>
      mockSuccessResponse({
        success: true,
        data: {
          total: 4,
          results: [tx],
          preferredCurrencyISOCode: 'USD',
        },
      })
    );
    apiSpyGetBtcUsd.mockImplementation(() =>
      mockSuccessResponse({
        data: {
          btcUsdPrice: '27796.155',
          btcUsdTimestamp: '1696281313',
        },
        message: 'Successfully retrieved BTC USD price ticker information.',
        success: true,
      })
    );
    const { getByText } = renderWithProviders(<TransactionsScreen />, {
      store,
    });
    await waitFor(() => expect(getByText(tx.description)).toBeDefined());
  });
});
