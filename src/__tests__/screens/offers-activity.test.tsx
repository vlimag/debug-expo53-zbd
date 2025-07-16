import React from 'react';

// Jest
import { fireEvent } from '@testing-library/react-native';
import { renderWithProviders, initialAppState } from '../../../.jest/store';

// Components
import { OffersActivityScreen } from '../../screens/offers-activity';

// Navigation
import { navigate } from '../../router/navigation-service';

// Constants
import { HOME_ROUTE, PASS_KYC_ROUTE } from '../../constants/routes';
import { OFFERS_ACTIVITY_SCREEN_WRAPPER_ID } from '../../constants/tests';
import { OffersActivityStatusEnum } from '../../constants/offers-activity';
import { IdVerificationNavigationOriginEnum, VerificationState } from '../../constants/id-verification';
import { FwbEnum } from '../../constants/referral-code';

// Test utils
import { setupStore } from '../../store';
import { sleep } from '../../../.jest/mock-utils';
import { waitFor } from '../../../.jest/wait-for-override';

// Types
import { OfferwallType } from '../../types/earn/common';

// Utils
import { getEarnActivityListItemTestId } from '../../utils/earn-activity';

// Hooks
import { useAds } from '../../hooks/query/useAds';
import { useEarnActivityTransactions } from '../../hooks/query/useEarnActivityTransactions';

jest.mock('../../hooks/query/useEarnActivityTransactions', () => ({
  useEarnActivityTransactions: jest.fn(),
}));

jest.mock('../../hooks/query/useAds', () => ({
  useAds: jest.fn(() => ({
    data: {},
    isFetching: false,
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  })),
}));

const mockUseEarnActivityTransactions = jest.mocked(useEarnActivityTransactions);
const mockUseAds = jest.mocked(useAds);

mockUseEarnActivityTransactions.mockReturnValue({
  transactions: [],
  isFetching: false,
  fetchNextPage: jest.fn(),
  hasNextPage: false,
  refetch: jest.fn(),
});

jest.mock('../../router/navigation-service', () => ({
  navigate: jest.fn(),
}));

jest.mock('../../utils/react-query', () => ({
  queryClient: {
    invalidateQueries: jest.fn(),
  },
}));

const defaultState = {
  ...initialAppState,
  account: {
    ...initialAppState.account,
    data: {
      ...initialAppState.account.data,
      isIdVerified: false,
    },
  },
  idVerification: {
    status: VerificationState.Processing,
  },
  events: {
    bottomNavRouteName: HOME_ROUTE,
    hasRenderedScreen: true,
    hasFetchedWallet: true,
  },
};

describe('OffersActivityScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    const store = setupStore(defaultState);
    const { getByTestId } = renderWithProviders(<OffersActivityScreen />, { store });
    expect(getByTestId(OFFERS_ACTIVITY_SCREEN_WRAPPER_ID)).toBeDefined();
  });

  it('displays correct screen title', () => {
    const store = setupStore(defaultState);
    const { getByText } = renderWithProviders(<OffersActivityScreen />, { store });
    expect(getByText('Your Rewards')).toBeDefined();
  });

  describe('Empty States', () => {
    it('shows empty earn games screen with correct content', async () => {
      const store = setupStore(defaultState);
      const { getByText } = renderWithProviders(<OffersActivityScreen />, { store });

      expect(getByText('Your Rewards')).toBeDefined();
      await sleep(1000);
      waitFor(() => expect(getByText('Find great deals, and earn some sats!')).toBeDefined());

      const earnNowButton = getByText('Earn Now!');
      fireEvent.press(earnNowButton);
      expect(navigate).toHaveBeenCalledWith(HOME_ROUTE);
    });
  });

  describe('ID Verification', () => {
    it('shows KYC banner when user is not verified and should see KYC banner', () => {
      const store = setupStore({
        ...defaultState,
        account: {
          ...defaultState.account,
          data: {
            ...defaultState.account.data,
            isIdVerified: false,
          },
        },
        idVerification: {
          status: VerificationState.Rejected,
        },
      });

      mockUseAds.mockReturnValue({
        data: {
          surveys: [],
          prompt_id_verification: true,
          earn: [],
          for_you: [],
          quests: [],
          arcade: [],
          applovin: false,
          applovin_payout: 0,
          banxa: false,
          coinbase: false,
          coinbase_bonus: false,
          coinbase_offer_url: null,
          daily_quest_avg_payout: 0,
          gokart: false,
          fwb_page: FwbEnum.Base,
          fwb_banner_img: '',
        },
        isFetching: false,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
        invalidateFingerprintAndRefetchAdsConfig: jest.fn(),
      });

      const { getByText } = renderWithProviders(<OffersActivityScreen />, { store });
      const verifyButton = getByText(/Verify your account to get paid faster/);
      fireEvent.press(verifyButton);
      expect(navigate).toHaveBeenCalledWith(PASS_KYC_ROUTE, {
        navigationOrigin: IdVerificationNavigationOriginEnum.OffersActivityScreen,
      });
    });

    it('hides KYC banner when user is not verified and should not see KYC banner', () => {
      const store = setupStore({
        ...defaultState,
        account: {
          ...defaultState.account,
          data: {
            ...defaultState.account.data,
            isIdVerified: true,
          },
        },
        idVerification: {
          status: VerificationState.Rejected,
        },
      });

      mockUseAds.mockReturnValue({
        data: {
          surveys: [],
          prompt_id_verification: false,
          earn: [],
          for_you: [],
          quests: [],
          arcade: [],
          applovin: false,
          applovin_payout: 0,
          banxa: false,
          coinbase: false,
          coinbase_bonus: false,
          coinbase_offer_url: null,
          daily_quest_avg_payout: 0,
          gokart: false,
          fwb_page: FwbEnum.Base,
          fwb_banner_img: '',
        },
        isFetching: false,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
        invalidateFingerprintAndRefetchAdsConfig: jest.fn(),
      });

      const { queryByText } = renderWithProviders(<OffersActivityScreen />, { store });
      expect(queryByText('Verify your account to get paid faster')).toBeNull();
    });

    it('hides KYC banner when user is verified', () => {
      const store = setupStore({
        ...defaultState,
        account: {
          ...defaultState.account,
          data: {
            ...defaultState.account.data,
            isIdVerified: true,
          },
        },
        idVerification: {
          status: VerificationState.Approved,
        },
      });

      const { queryByText } = renderWithProviders(<OffersActivityScreen />, { store });
      expect(queryByText('Verify your account to get paid faster')).toBeNull();
    });
  });

  describe('Modal Functionality', () => {
    it('shows pending payout modal with correct data', async () => {
      const threeDaysFromNow = new Date();
      threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
      const payableFromDate = threeDaysFromNow.toISOString();

      mockUseEarnActivityTransactions.mockReturnValue({
        transactions: [
          {
            title: 'test-1',
            id: '1',
            status: OffersActivityStatusEnum.PENDING,
            payableFrom: payableFromDate,
            payoutData: {
              zbdTxId: '1',
              zbdTxSettledAt: '2024-01-01',
            },
            amount: '100',
            completedAt: '2024-01-01',
            description: 'test-1',
            offerwall: OfferwallType.adjoe,
            reason: null,
          },
        ],
        isFetching: false,
        fetchNextPage: jest.fn(),
        hasNextPage: false,
        refetch: jest.fn(),
      });

      const { getByTestId, getByText } = renderWithProviders(<OffersActivityScreen />);

      const pendingItem = getByTestId(getEarnActivityListItemTestId({ title: 'test-1' }));

      fireEvent.press(pendingItem);

      expect(getByText(/approximately 3 days/)).toBeDefined();
    });

    it('shows rejected payout modal with correct data', () => {
      mockUseEarnActivityTransactions.mockReturnValue({
        transactions: [
          {
            title: 'test-1',
            id: '1',
            status: OffersActivityStatusEnum.REJECTED,
            payableFrom: '',
            payoutData: {
              zbdTxId: '1',
              zbdTxSettledAt: '2024-01-01',
            },
            amount: '100',
            completedAt: '2024-01-01',
            description: 'test-1',
            offerwall: OfferwallType.adjoe,
            reason: 'Saul decided against it.',
          },
        ],
        isFetching: false,
        fetchNextPage: jest.fn(),
        hasNextPage: false,
        refetch: jest.fn(),
      });

      const { getByTestId, getByText } = renderWithProviders(<OffersActivityScreen />);
      const rejectedItem = getByTestId(getEarnActivityListItemTestId({ title: 'test-1' }));

      fireEvent.press(rejectedItem);

      expect(getByText(/Saul decided against it./)).toBeDefined();
    });
  });
});
