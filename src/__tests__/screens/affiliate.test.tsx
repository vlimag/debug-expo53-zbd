import React from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';

// Utils
import * as Clipboard from '../../utils/clipboard';
import * as Toast from '../../utils/toast';
import { navigate } from '../../router/navigation-service';

// Screens
import { AffiliateScreen } from '../../screens/referrals/affiliate-screen';

// Mock Utils
import { renderWithProviders, initialAppState } from '../../../.jest/store';
import { setupStore } from '../../store';

// Constants
import { REFERRAL_SCREEN_ACTIVITY_INDICATOR_TEST_ID, REFERRAL_SCREEN_COPY_TEST_ID } from '../../constants/tests';
import { REFERRAL_CODE_URL } from '../../constants/referral-code';
import { IdVerificationNavigationOriginEnum, VerificationState } from '../../constants/id-verification';
import { PASS_KYC_ROUTE } from '../../constants/routes';

jest.mock('../../hooks/query/useReferrals', () => ({
  useReferredUsers: jest.fn(() => ({
    referred: {
      code: 'TEST123',
      data: [
        { id: '1', user: { username: 'user1' }, created_at: '2023-01-01' },
        { id: '2', user: { username: 'user2' }, created_at: '2023-01-02' },
      ],
    },
    isFetching: false,
    refetch: jest.fn(),
  })),
}));

jest.mock('../../hooks/query/useAds', () => ({
  useAds: jest.fn(() => ({
    data: {
      fwb_page: 'base',
      fwb_banner_img: '',
    },
    isLoading: false,
  })),
}));

jest.mock('../../hooks/useIsIdVerified', () => ({
  useIsIdVerified: jest.fn(() => false),
}));

jest.mock('../../utils/clipboard', () => ({
  saveToClipboard: jest.fn(),
}));

jest.mock('../../utils/toast', () => ({
  toastSuccess: jest.fn(),
}));

jest.mock('../../router/navigation-service', () => ({
  navigate: jest.fn(),
}));

const mockUseReferredUsers = jest.requireMock('../../hooks/query/useReferrals').useReferredUsers;
const mockUseAds = jest.requireMock('../../hooks/query/useAds').useAds;
const mockUseIsIdVerified = jest.requireMock('../../hooks/useIsIdVerified').useIsIdVerified;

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
};

describe('AffiliateScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with invitees', async () => {
    const store = setupStore(defaultState);
    const { getByText, getAllByText } = renderWithProviders(<AffiliateScreen />, { store });

    expect(getByText('Friends with\nBenefits')).toBeDefined();
    expect(getByText('Your referral link:')).toBeDefined();
    expect(getByText(`${REFERRAL_CODE_URL}TEST123`)).toBeDefined();
    expect(getByText('Share')).toBeDefined();
    expect(getByText('How it works')).toBeDefined();
    expect(getByText('Your invites')).toBeDefined();
    expect(getAllByText('Gamertag')).toBeDefined();
    expect(getAllByText('Joined')).toBeDefined();
    expect(getByText('user1')).toBeDefined();
    expect(getByText('user2')).toBeDefined();
  });

  it('handles copy to clipboard', async () => {
    const store = setupStore(defaultState);
    const { getByTestId } = renderWithProviders(<AffiliateScreen />, { store });
    const codeText = getByTestId(REFERRAL_SCREEN_COPY_TEST_ID);

    fireEvent.press(codeText);

    await waitFor(() => {
      expect(Clipboard.saveToClipboard).toHaveBeenCalledWith(`${REFERRAL_CODE_URL}TEST123`);
      expect(Toast.toastSuccess).toHaveBeenCalledWith('Referral code copied to clipboard');
    });
  });

  it('displays loading state when fetching', async () => {
    mockUseReferredUsers.mockImplementationOnce(() => ({
      referred: null,
      isFetching: true,
      refetch: jest.fn(),
    }));

    const store = setupStore(defaultState);
    const { getByTestId } = renderWithProviders(<AffiliateScreen />, { store });

    expect(getByTestId(REFERRAL_SCREEN_ACTIVITY_INDICATOR_TEST_ID)).toBeDefined();
  });

  it('displays empty state when no invites', async () => {
    mockUseReferredUsers.mockImplementationOnce(() => ({
      referred: { code: 'TEST123', data: [] },
      isFetching: false,
      refetch: jest.fn(),
    }));

    const store = setupStore(defaultState);
    const { getByText } = renderWithProviders(<AffiliateScreen />, { store });

    expect(getByText('No invites yet')).toBeDefined();
    expect(getByText('Share your code and make some\nfriends with benefits!')).toBeDefined();
  });

  describe('ID Verification', () => {
    it('shows verify button when user is not verified and two_for_two is enabled', () => {
      mockUseAds.mockImplementationOnce(() => ({
        data: {
          fwb_page: 'two_for_two',
          fwb_banner_img: '',
        },
        isLoading: false,
      }));

      mockUseIsIdVerified.mockImplementationOnce(() => false);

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

      const { getByText } = renderWithProviders(<AffiliateScreen />, { store });
      const verifyButton = getByText('Verify Now');

      fireEvent.press(verifyButton);
      expect(navigate).toHaveBeenCalledWith(PASS_KYC_ROUTE, {
        navigationOrigin: IdVerificationNavigationOriginEnum.ReferralsScreen,
      });
    });

    it('shows processing state when ID verification is in progress', () => {
      mockUseAds.mockImplementationOnce(() => ({
        data: {
          fwb_page: 'two_for_two',
          fwb_banner_img: '',
        },
        isLoading: false,
      }));

      mockUseIsIdVerified.mockImplementationOnce(() => false);

      const store = setupStore({
        ...defaultState,
        idVerification: {
          status: VerificationState.Processing,
        },
      });

      const { getByText } = renderWithProviders(<AffiliateScreen />, { store });
      expect(getByText('Processing ID Verification')).toBeDefined();
    });

    it('shows referral code when user is verified', () => {
      mockUseAds.mockImplementationOnce(() => ({
        data: {
          fwb_page: 'two_for_two',
          fwb_banner_img: '',
        },
        isLoading: false,
      }));

      mockUseIsIdVerified.mockImplementationOnce(() => true);

      const store = setupStore({
        ...defaultState,
        account: {
          ...defaultState.account,
          data: {
            ...defaultState.account.data,
            isIdVerified: true,
          },
        },
      });

      const { getByText } = renderWithProviders(<AffiliateScreen />, { store });
      expect(getByText('Your referral link:')).toBeDefined();
      expect(getByText(`${REFERRAL_CODE_URL}TEST123&deep_link_value=fwb_two_for_two`)).toBeDefined();
    });
  });

  describe('Two for Two', () => {
    it('displays two for two content when enabled', () => {
      mockUseAds.mockImplementationOnce(() => ({
        data: {
          fwb_page: 'two_for_two',
          fwb_banner_img: '',
        },
        isLoading: false,
      }));

      mockUseIsIdVerified.mockImplementationOnce(() => false);

      const store = setupStore(defaultState);
      const { getByText } = renderWithProviders(<AffiliateScreen />, { store });

      expect(getByText('$2 for you, $2 for\na friend')).toBeDefined();
      expect(getByText(/Limited time only, invite your friends to ZBD using your referral code/)).toBeDefined();
    });

    it('displays base content when two for two is not enabled', () => {
      mockUseAds.mockImplementationOnce(() => ({
        data: {
          fwb_page: 'base',
          fwb_banner_img: '',
        },
        isLoading: false,
      }));

      mockUseIsIdVerified.mockImplementationOnce(() => false);

      const store = setupStore(defaultState);
      const { getByText } = renderWithProviders(<AffiliateScreen />, { store });

      expect(getByText('Friends with\nBenefits')).toBeDefined();
      expect(getByText(/Invite your friends to ZBD using your referral code/)).toBeDefined();
    });
  });
});
