import React from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';

// Screens
import { WithdrawScreen } from '../../screens/withdraw';

// Mock Utils
import { renderWithProviders, initialAppState } from '../../../.jest/store';

// Services
import * as navigationServices from '../../router/navigation-service';

// Hooks
import { useCashoutOptions } from '../../hooks/query/useCashoutOptions';
import { useGeneralLightningProviders } from '../../hooks/useGeneralLightningProviders';

// Constants
import { WALLET_STATE } from '../../constants/compliance';
import { CashoutType } from '../../constants/cash-out';
import { LINK_LIGHTNING_ADDR_ROUTE } from '../../constants/routes';
import { CASHOUT_NAVBAR_FLAG } from '../../constants/tests';

jest.mock('../../hooks/query/useCashoutOptions');
jest.mock('../../hooks/useGeneralLightningProviders');
jest.mock('../../router/navigation-service');
jest.mock('@intercom/intercom-react-native', () => ({
  presentContent: jest.fn(),
}));

const mockCashoutOptions = [
  { title: 'Kraken', subtitle: 'Description', type: CashoutType.Kraken },
  { title: 'Coinbase', subtitle: 'Description', type: CashoutType.Coinbase },
  { title: 'Cash App', subtitle: 'Description', type: CashoutType.CashApp },
  { title: 'Bitfinex', subtitle: 'Description', type: CashoutType.Bitfinex },
  { title: 'Binance', subtitle: 'Description', type: CashoutType.Binance },
];

describe('WithdrawScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useCashoutOptions as jest.Mock).mockReturnValue({ data: [], isFetching: false });
    (useGeneralLightningProviders as jest.Mock).mockReturnValue([]);
  });

  it('renders correctly', async () => {
    const { getByText, getAllByText } = renderWithProviders(<WithdrawScreen />);

    expect(getAllByText('Transfer')).toHaveLength(2);
    expect(getByText('Select a method to transfer sats')).toBeTruthy();
    expect(getByText('Link Lightning Address')).toBeTruthy();
  });

  it('navigates to Link Lightning Address screen when button is pressed', async () => {
    const { getByText } = renderWithProviders(<WithdrawScreen />);
    const linkButton = getByText('Link Lightning Address');

    fireEvent.press(linkButton);

    await waitFor(() => {
      expect(navigationServices.navigate).toHaveBeenCalledWith(LINK_LIGHTNING_ADDR_ROUTE);
    });
  });

  it('renders cashout options when data is available', async () => {
    (useCashoutOptions as jest.Mock).mockReturnValue({
      data: [
        { title: 'Option 1', subtitle: 'Description 1', type: 'CASHOUT_OPTION' },
        { title: 'Option 2', subtitle: 'Description 2', type: 'CASHOUT_OPTION' },
      ],
      isFetching: false,
    });

    const mockState = {
      ...initialAppState,
      wallet: {
        ...initialAppState.wallet,
        data: { status: WALLET_STATE.ACTIVE },
      },
    };

    const { getByText } = renderWithProviders(<WithdrawScreen />, {
      preloadedState: mockState,
    });

    await waitFor(() => {
      expect(getByText('Option 1')).toBeTruthy();
      expect(getByText('Description 1')).toBeTruthy();
      expect(getByText('Option 2')).toBeTruthy();
      expect(getByText('Description 2')).toBeTruthy();
    });
  });
});

describe('WithdrawScreen with different compliance configs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useCashoutOptions as jest.Mock).mockReturnValue({
      data: mockCashoutOptions,
      isFetching: false,
    });
    (useGeneralLightningProviders as jest.Mock).mockReturnValue([]);
  });

  describe('Active user class', () => {
    const mockState = {
      ...initialAppState,
      wallet: {
        ...initialAppState.wallet,
        data: { status: WALLET_STATE.ACTIVE },
      },
    };

    it('shows all cashout options for active users', async () => {
      const { getByText, queryByText } = renderWithProviders(<WithdrawScreen />, {
        preloadedState: mockState,
      });

      await waitFor(() => {
        expect(getByText('Kraken')).toBeTruthy();
        expect(getByText('Coinbase')).toBeTruthy();
        expect(getByText('Cash App')).toBeTruthy();
        expect(getByText('Binance')).toBeTruthy();
        expect(getByText('Link Lightning Address')).toBeTruthy();
      });

      expect(queryByText('ZBD only supports cash out to the above wallet providers')).toBeNull();
    });

    it('does not show jurisdiction flag', () => {
      const { queryByTestId } = renderWithProviders(<WithdrawScreen />, {
        preloadedState: mockState,
      });
      expect(queryByTestId(CASHOUT_NAVBAR_FLAG)).toBeNull();
    });
  });

  describe('Restricted US States user class', () => {
    beforeEach(() => {
      const restrictedUSOptions = [
        { title: 'Kraken', subtitle: 'Description', type: CashoutType.Kraken },
        { title: 'Coinbase', subtitle: 'Description', type: CashoutType.Coinbase },
        { title: 'Cash App', subtitle: 'Description', type: CashoutType.CashApp },
      ];

      (useCashoutOptions as jest.Mock).mockReturnValue({
        data: restrictedUSOptions,
        isFetching: false,
      });
    });

    const mockState = {
      ...initialAppState,
      wallet: {
        ...initialAppState.wallet,
        data: { status: WALLET_STATE.RESTRICTED_US_REGION },
      },
    };

    it('shows only allowed cashout options for US restricted users', async () => {
      const { getByText, queryByText } = renderWithProviders(<WithdrawScreen />, {
        preloadedState: mockState,
      });

      await waitFor(() => {
        expect(getByText('Kraken')).toBeTruthy();
        expect(getByText('Coinbase')).toBeTruthy();
        expect(getByText('Cash App')).toBeTruthy();
        expect(queryByText('Binance')).toBeNull();
        expect(queryByText('Bitfinex')).toBeNull();
      });
    });

    it('shows US jurisdiction flag', () => {
      const { getByTestId } = renderWithProviders(<WithdrawScreen />, {
        preloadedState: mockState,
      });
      expect(getByTestId(CASHOUT_NAVBAR_FLAG)).toBeTruthy();
    });
  });

  describe('Restricted EU user class', () => {
    const mockState = {
      ...initialAppState,
      wallet: {
        ...initialAppState.wallet,
        data: { status: WALLET_STATE.RESTRICTED_EU },
      },
    };

    it('shows MICAR disclaimer and restricted options', async () => {
      const { getByText, queryByText } = renderWithProviders(<WithdrawScreen />, {
        preloadedState: mockState,
      });

      await waitFor(() => {
        expect(getByText(/ZBD only supports cash out to the above wallet providers./)).toBeTruthy();
        expect(queryByText('Link Lightning Address')).toBeNull();
      });
    });

    it('does not show Lightning Address option', () => {
      const { queryByText } = renderWithProviders(<WithdrawScreen />, {
        preloadedState: mockState,
      });
      expect(queryByText('Link Lightning Address')).toBeNull();
    });
  });

  describe('Restricted EU KYC user class', () => {
    beforeEach(() => {
      const restrictedEUOptions = [
        { title: 'Kraken', subtitle: 'Description', type: CashoutType.Kraken },
        { title: 'Coinbase', subtitle: 'Description', type: CashoutType.Coinbase },
        { title: 'Bitfinex', subtitle: 'Description', type: CashoutType.Bitfinex },
      ];

      (useCashoutOptions as jest.Mock).mockReturnValue({
        data: restrictedEUOptions,
        isFetching: false,
      });
    });

    const mockState = {
      ...initialAppState,
      wallet: {
        ...initialAppState.wallet,
        data: { status: WALLET_STATE.RESTRICTED_EU_KYC },
      },
    };

    it('shows only KYC-approved exchanges', async () => {
      const { getByText, queryByText } = renderWithProviders(<WithdrawScreen />, {
        preloadedState: mockState,
      });

      await waitFor(() => {
        expect(getByText('Kraken')).toBeTruthy();
        expect(getByText('Coinbase')).toBeTruthy();
        expect(getByText('Bitfinex')).toBeTruthy();
        expect(queryByText('Cash App')).toBeNull();
        expect(queryByText('Binance')).toBeNull();
      });
    });

    it('shows EU flag and MICAR disclaimer', () => {
      const { getByTestId, getByText } = renderWithProviders(<WithdrawScreen />, {
        preloadedState: mockState,
      });
      expect(getByTestId(CASHOUT_NAVBAR_FLAG)).toBeTruthy();
      expect(getByText(/ZBD only supports cash out to the above wallet providers./)).toBeTruthy();
    });
  });
});
