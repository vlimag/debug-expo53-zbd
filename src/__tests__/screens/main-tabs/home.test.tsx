import React from 'react';

// Constants
import { HOME_SCREEN_WRAPPER } from '../../../constants/tests';

// Components
import { HomeTabScreen } from '../../../screens/main-tabs/home';
import { EarnOutOfOrderCard } from '../../../components/earn/earn-out-of-order-card';

// Jest
import { waitFor } from '../../../../.jest/wait-for-override';
import { renderWithProviders } from '../../../../.jest/store';

// Mock the ChartRanges enum directly
const mockChartRangesOneDay = '1d';

// Mock components
jest.mock('../../../components/discord-section', () => ({
  DiscordSection: jest.fn().mockImplementation(() => null),
}));

jest.mock('../../../components/earn/out-of-order-card', () => ({
  OutOfOrderCard: jest.fn().mockImplementation(() => null),
}));

jest.mock('../../../components/home/bitcoin-zone', () => ({
  BitcoinZone: jest.fn().mockImplementation(() => null),
}));

jest.mock('../../../components/ordered-text-section', () => ({
  OrderedTextSection: jest.fn().mockImplementation(() => null),
}));

jest.mock('../../../components/earn/earn-out-of-order-card', () => ({
  EarnOutOfOrderCard: jest.fn().mockImplementation(() => null),
}));

jest.mock('../../../components/nav-bar/balance-elegant', () => ({
  WalletBalanceElegant: jest.fn().mockImplementation(() => null),
}));

jest.mock('../../../components/common/coin-loader', () => ({
  CoinLoader: jest.fn().mockImplementation(() => null),
}));

jest.mock('../../../hooks/useHubDBTableData', () => ({
  useGetHubDbData: jest.fn().mockReturnValue({
    data: [
      {
        name: 'Discord Event 1',
        description: 'Test discord event',
        url: 'https://discord.com/test',
        image: { url: 'https://example.com/image.jpg' },
        link: 'https://example.com',
        order: 1,
      },
    ],
    isLoading: false,
  }),
}));

jest.mock('../../../hooks/query/useAds', () => ({
  useAds: jest.fn().mockReturnValue({
    data: {
      for_you: [
        {
          id: '1',
          title: 'Test offer',
          description: 'Test description',
        },
      ],
      daily_quest_avg_payout: 1000,
    },
    isError: false,
    refetch: jest.fn(),
    isFetching: false,
  }),
}));

jest.mock('../../../hooks/query/useLaunchDataAuth', () => ({
  useLaunchDataAuth: jest.fn().mockReturnValue({
    btcChartData: {
      data: {
        [mockChartRangesOneDay]: [
          { timestamp: 1649097600000, price: 46000 },
          { timestamp: 1649184000000, price: 47000 },
        ],
      },
    },
  }),
}));

jest.mock('../../../actions/fetch-wallet', () => ({
  fetchWallet: jest.fn(),
}));

jest.setTimeout(10000);

describe('Home Tab Screen Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders without crashing', () => {
    const { getByTestId } = renderWithProviders(<HomeTabScreen />);
    expect(getByTestId(HOME_SCREEN_WRAPPER)).toBeDefined();
  });

  it('displays loader when fetching data', () => {
    require('../../../hooks/useHubDBTableData').useGetHubDbData.mockReturnValue({
      data: null,
      isLoading: true,
    });

    require('../../../hooks/query/useAds').useAds.mockReturnValue({
      data: null,
      isError: false,
      refetch: jest.fn(),
      isFetching: true,
    });

    const { CoinLoader } = require('../../../components/common/coin-loader');
    renderWithProviders(<HomeTabScreen />);

    expect(CoinLoader).toHaveBeenCalled();
  });

  it('displays EarnOutOfOrderCard when adsConfig error occurs', async () => {
    require('../../../hooks/query/useAds').useAds.mockReturnValue({
      data: null,
      isError: true,
      refetch: jest.fn(),
      isFetching: false,
    });

    require('../../../hooks/useHubDBTableData').useGetHubDbData.mockReturnValue({
      data: null,
      isLoading: false,
    });

    renderWithProviders(<HomeTabScreen />);
    await waitFor(() => expect(EarnOutOfOrderCard).toHaveBeenCalled());
  });
});
