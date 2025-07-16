import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';

// Screens
import { BuyBitcoinBanxa } from '../../../screens/deposits/buy-bitcoin-banxa';

// Mock Utils
import { renderWithProviders } from '../../../../.jest/store';

// Hooks
import { useBanxaRate } from '../../../hooks/query/useBanxaRate';

// Services
import { navigate } from '../../../router/navigation-service';

// Constants
import { BANXA_CHECKOUT_ROUTE, WALLET_ROUTE } from '../../../constants/routes';

jest.mock('../../../hooks/query/useBanxaRate');
jest.mock('../../../router/navigation-service');
jest.mock('../../../utils/toast');
jest.mock('../../../analytics/mixpanel/events');
jest.mock('../../../hooks/useAndroidBackButton', () => ({
  useAndroidBackButton: jest.fn((callback) => callback),
}));

describe('BuyBitcoinBanxa', () => {
  const mockUseBanxaRate = useBanxaRate as jest.MockedFunction<typeof useBanxaRate>;
  const mockRefetch = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseBanxaRate.mockReturnValue({
      data: {
        minAmount: '10',
        maxAmount: '1000',
        bitcoinPrice: '30000',
        satsAmount: '100000',
      },
      refetch: mockRefetch,
      isLoading: false,
    });
  });

  it('renders correctly', () => {
    const { getByText } = renderWithProviders(<BuyBitcoinBanxa />);
    expect(getByText('Buy Bitcoin')).toBeTruthy();
    expect(getByText('Next')).toBeTruthy();
  });

  it('handles button action correctly after user entered amount', async () => {
    const { getByText, getByTestId } = renderWithProviders(<BuyBitcoinBanxa />);
    const number1ByTestId = getByTestId('keyboard-key-1');
    const number0ByTestId = getByTestId('keyboard-key-0');
    fireEvent.press(number1ByTestId);
    fireEvent.press(number0ByTestId);

    await act(async () => {
      fireEvent.press(getByText('Next'));
    });

    expect(mockRefetch).toHaveBeenCalled();
    expect(getByText('Proceed to Checkout on')).toBeTruthy();
  });

  it('handles checkout correctly', async () => {
    const { getByText, getByTestId } = renderWithProviders(<BuyBitcoinBanxa />);

    const number1ByTestId = getByTestId('keyboard-key-1');
    const number0ByTestId = getByTestId('keyboard-key-0');
    fireEvent.press(number1ByTestId);
    fireEvent.press(number0ByTestId);

    await act(async () => {
      fireEvent.press(getByText('Next'));
    });

    await act(async () => {
      fireEvent.press(getByText('Proceed to Checkout on'));
    });

    expect(navigate).toHaveBeenCalledWith(BANXA_CHECKOUT_ROUTE, {
      fiatValue: '10',
      satsValue: 0,
    });
  });

  it('shows cancel button on confirm step', async () => {
    const { getByText, getByTestId } = renderWithProviders(<BuyBitcoinBanxa />);

    const number1ByTestId = getByTestId('keyboard-key-1');
    const number0ByTestId = getByTestId('keyboard-key-0');
    fireEvent.press(number1ByTestId);
    fireEvent.press(number0ByTestId);

    await act(async () => {
      fireEvent.press(getByText('Next'));
    });

    expect(getByText('Cancel')).toBeTruthy();
  });

  it('navigates to wallet route on cancel', async () => {
    const { getByText, getByTestId } = renderWithProviders(<BuyBitcoinBanxa />);

    const number1ByTestId = getByTestId('keyboard-key-1');
    const number0ByTestId = getByTestId('keyboard-key-0');
    fireEvent.press(number1ByTestId);
    fireEvent.press(number0ByTestId);

    await act(async () => {
      fireEvent.press(getByText('Next'));
    });

    fireEvent.press(getByText('Cancel'));

    expect(navigate).toHaveBeenCalledWith(WALLET_ROUTE);
  });
});
