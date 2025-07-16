import React from 'react';

// Test utils
import { renderWithProviders } from '../../../.jest/store';
import { useAds } from '../../hooks/query/useAds';

// Components
import { BuyBitcoinScreen } from '../../screens/buy-bitcoin';

jest.mock('../../hooks/query/useAds', () => ({
  useAds: jest.fn(),
}));

jest.setTimeout(30000);

jest.mock('@intercom/intercom-react-native', () => ({
  __esModule: true,
  default: {
    presentContent: jest.fn(),
  },
  IntercomContent: {
    articleWithArticleId: jest.fn().mockReturnValue({ id: '9897793' }),
  },
}));

describe('BuyBitcoin Screen', () => {
  beforeEach(() => {
    (useAds as jest.Mock).mockReturnValue({
      data: {
        coinbase: 20000,
        coinbase_offer_url: 'https://example.com/coinbase-offer',
      },
      isLoading: false,
    });
  });

  it('renders without crashing', async () => {
    const { getAllByText } = renderWithProviders(<BuyBitcoinScreen />);

    const elements = getAllByText('Buy Bitcoin');
    expect(elements.length).toBeGreaterThan(0);
  });
});
