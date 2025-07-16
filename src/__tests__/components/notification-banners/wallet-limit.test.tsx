import React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Jest
import { renderWithProviders, initialAppState } from '../../../../.jest/store';
import { setupStore } from '../../../store';
import { waitFor } from '../../../../.jest/wait-for-override';

// Components
import { WalletBalanceLimitReachedBanner } from '../../../components/notification-banners/wallet-limit';

// Services
import CacheService from '../../../services/cache';

// Constants
import {
  WALLET_BALANCE_LIMIT_REACHED,
  WALLET_BALANCE_LIMIT_REACHED_2,
  WALLET_BALANCE_LIMIT_REACHED__KYC_2,
} from '../../../constants/messages';
import {
  GENERIC_NOTIFICATION_CLOSE_BUTTON_TEST_ID,
  WALLET_BALANCE_LIMIT_REACHED_TEST_ID,
} from '../../../constants/tests';
import { WALLET_BALANCE_LIMIT_CACHE_KEY } from '../../../constants/cache';

jest.mock('../../../services/cache', () => ({
  __esModule: true,
  default: {
    setValue: jest.fn(),
    getValueIfNotExpired: jest.fn(),
  },
}));

const initialState = {
  ...initialAppState,
  account: {
    data: {
      isIdVerified: false,
    },
  },
  wallet: {
    data: {
      balance: 900000,
      systemMaxBalance: 1000000,
    },
  },
};

describe('WalletBalanceLimitReachedBanner', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (CacheService.getValueIfNotExpired as jest.Mock).mockResolvedValue(null);
  });

  it('renders without crashing', async () => {
    const store = setupStore(initialState);
    const { findByTestId } = renderWithProviders(<WalletBalanceLimitReachedBanner />, { store });
    const wrapper = await findByTestId(WALLET_BALANCE_LIMIT_REACHED_TEST_ID);
    expect(wrapper).toBeDefined();
  });

  it('shows banner when limit is reached and not hidden', async () => {
    const store = setupStore(initialState);
    const { findByTestId, getByText } = renderWithProviders(<WalletBalanceLimitReachedBanner />, { store });

    await findByTestId(WALLET_BALANCE_LIMIT_REACHED_TEST_ID);
    expect(getByText(WALLET_BALANCE_LIMIT_REACHED)).toBeDefined();
    expect(getByText(WALLET_BALANCE_LIMIT_REACHED__KYC_2)).toBeDefined();
  });

  it('shows KYC message when user is not verified', async () => {
    const store = setupStore(initialState);
    const { findByTestId, getByText } = renderWithProviders(<WalletBalanceLimitReachedBanner />, { store });

    await findByTestId(WALLET_BALANCE_LIMIT_REACHED_TEST_ID);
    expect(getByText(WALLET_BALANCE_LIMIT_REACHED__KYC_2)).toBeDefined();
  });

  it('shows regular message when user is verified', async () => {
    const verifiedState = {
      ...initialState,
      account: {
        data: {
          isIdVerified: true,
        },
      },
    };
    const store = setupStore(verifiedState);
    const { findByTestId, getByText } = renderWithProviders(<WalletBalanceLimitReachedBanner />, { store });

    await findByTestId(WALLET_BALANCE_LIMIT_REACHED_TEST_ID);
    expect(getByText(WALLET_BALANCE_LIMIT_REACHED_2)).toBeDefined();
  });

  it('hides banner when cache indicates it should be hidden', async () => {
    (CacheService.getValueIfNotExpired as jest.Mock).mockResolvedValue(true);
    const store = setupStore(initialState);
    const { queryByTestId } = renderWithProviders(<WalletBalanceLimitReachedBanner />, { store });

    await waitFor(() => {
      expect(queryByTestId(WALLET_BALANCE_LIMIT_REACHED_TEST_ID)).toBeNull();
    });
  });

  it('hides banner when limit is not reached', async () => {
    const notReachedState = {
      ...initialState,
      wallet: {
        data: {
          balance: 500000,
          systemMaxBalance: 1000000,
        },
      },
    };
    const store = setupStore(notReachedState);
    const { queryByTestId } = renderWithProviders(<WalletBalanceLimitReachedBanner />, { store });

    await waitFor(() => {
      expect(queryByTestId(WALLET_BALANCE_LIMIT_REACHED_TEST_ID)).toBeNull();
    });
  });

  it('calls hideNotification when close button is clicked', async () => {
    const store = setupStore(initialState);
    (CacheService.setValue as jest.Mock).mockResolvedValue(undefined); // Explicitly set mock

    const { findByTestId, queryByTestId } = renderWithProviders(<WalletBalanceLimitReachedBanner />, { store });

    await findByTestId(WALLET_BALANCE_LIMIT_REACHED_TEST_ID);
    const closeButton = await findByTestId(GENERIC_NOTIFICATION_CLOSE_BUTTON_TEST_ID);

    fireEvent.press(closeButton);

    expect(CacheService.setValue).toHaveBeenCalledWith(WALLET_BALANCE_LIMIT_CACHE_KEY, 1);

    await waitFor(() => {
      expect(queryByTestId(WALLET_BALANCE_LIMIT_REACHED_TEST_ID)).toBeNull();
    });
  });
});
