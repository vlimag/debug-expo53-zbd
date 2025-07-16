import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components/native';
import { QueryClient, QueryClientProvider } from 'react-query';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MenuProvider } from 'react-native-popup-menu';

// Components
import { SurveysMiddleCard } from '../../../components/earn/surveys/surveys-middle-card';

// Types
import { OfferwallType } from '../../../types/earn/common';

// Utils
import { navigateBitlabs, navigateCpxResearch, navigateTapResearch } from '../../../utils/earn';

// Test utils
import { initialAppState } from '../../../../.jest/store';

// Store
import { setupStore } from '../../../store';

jest.mock('../../../providers/tap-research-provider', () => ({
  useTapResearch: jest.fn(),
}));

jest.mock('../../../hooks/query/useAds', () => ({
  useAds: jest.fn(),
}));

jest.mock('../../../utils/earn', () => ({
  navigateBitlabs: jest.fn(),
  navigateCpxResearch: jest.fn(),
  navigateTapResearch: jest.fn(),
}));

jest.mock('react-native-tapresearch', () => ({
  TapSdkAdapter: {
    initializeSdk: jest.fn(),
    showContentForPlacement: jest.fn(),
    sendUserAttributes: jest.fn(),
    setUniqueUserIdentifier: jest.fn(),
    canShowContentForPlacement: jest.fn().mockResolvedValue(true),
  },
  TapSdkUI: jest.fn(() => null),
  TapUserAttributes: {},
  PlacementCustomParamsProps: {},
}));

const renderWithCustomWrapper = (ui: React.ReactElement) => {
  const store = setupStore({
    ...initialAppState,
    account: {
      ...initialAppState.account,
      data: {
        ...initialAppState.account.data,
        id: 'test-user-id',
        isIdVerified: true,
        username: 'test-username',
        email: 'test@example.com',
      },
    },
  });
  const queryClient = new QueryClient();

  return render(
    <SafeAreaProvider>
      <Provider store={store}>
        <MenuProvider>
          <QueryClientProvider client={queryClient}>
            <ThemeProvider theme={store.getState().theme}>
              <NavigationContainer>{ui}</NavigationContainer>
            </ThemeProvider>
          </QueryClientProvider>
        </MenuProvider>
      </Provider>
    </SafeAreaProvider>
  );
};

describe('SurveysMiddleCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders nothing when no surveys are available', () => {
    const { useTapResearch } = require('../../../providers/tap-research-provider');
    const { useAds } = require('../../../hooks/query/useAds');

    useTapResearch.mockReturnValue({ placement: null });
    useAds.mockReturnValue({ data: { surveys: [] } });

    const { queryByText } = renderWithCustomWrapper(<SurveysMiddleCard />);

    expect(queryByText('For you')).toBeNull();
  });

  it('renders survey card with TapResearch when placement is available', () => {
    const { useTapResearch } = require('../../../providers/tap-research-provider');
    const { useAds } = require('../../../hooks/query/useAds');

    useTapResearch.mockReturnValue({ placement: 'test-placement' });
    useAds.mockReturnValue({
      data: {
        surveys: [
          {
            offerwall: OfferwallType.tap,
            order: 1,
            card_title: 'TapResearch Survey',
            card_icon_url: 'https://example.com/icon.png',
          },
        ],
      },
    });

    const { getByText } = renderWithCustomWrapper(<SurveysMiddleCard />);

    expect(getByText('For you')).toBeTruthy();
    expect(getByText('TapResearch Survey')).toBeTruthy();
    expect(getByText('Earn Now')).toBeTruthy();
  });

  it('renders survey card with Bitlabs when TapResearch is not available', () => {
    const { useTapResearch } = require('../../../providers/tap-research-provider');
    const { useAds } = require('../../../hooks/query/useAds');

    useTapResearch.mockReturnValue({ placement: null });
    useAds.mockReturnValue({
      data: {
        surveys: [
          {
            offerwall: OfferwallType.bitlabs,
            order: 1,
            card_title: 'Bitlabs Survey',
            card_icon_url: 'https://example.com/icon.png',
          },
        ],
      },
    });

    const { getByText } = renderWithCustomWrapper(<SurveysMiddleCard />);

    expect(getByText('For you')).toBeTruthy();
    expect(getByText('Bitlabs Survey')).toBeTruthy();
    expect(getByText('Earn Now')).toBeTruthy();
  });

  it('navigates to TapResearch when card is pressed and placement is available', () => {
    const { useTapResearch } = require('../../../providers/tap-research-provider');
    const { useAds } = require('../../../hooks/query/useAds');

    useTapResearch.mockReturnValue({ placement: 'test-placement' });
    useAds.mockReturnValue({
      data: {
        surveys: [
          {
            offerwall: OfferwallType.tap,
            order: 1,
            card_title: 'TapResearch Survey',
            card_icon_url: 'https://example.com/icon.png',
          },
        ],
      },
    });

    const { getByText } = renderWithCustomWrapper(<SurveysMiddleCard />);

    fireEvent.press(getByText('Earn Now'));

    expect(navigateTapResearch).toHaveBeenCalledWith({ isIdVerified: true, placement: 'test-placement' });
  });

  it('navigates to Bitlabs when card is pressed', () => {
    const { useTapResearch } = require('../../../providers/tap-research-provider');
    const { useAds } = require('../../../hooks/query/useAds');

    useTapResearch.mockReturnValue({ placement: null });
    useAds.mockReturnValue({
      data: {
        surveys: [
          {
            offerwall: OfferwallType.bitlabs,
            order: 1,
            card_title: 'Bitlabs Survey',
            card_icon_url: 'https://example.com/icon.png',
          },
        ],
      },
    });

    const { getByText } = renderWithCustomWrapper(<SurveysMiddleCard />);

    fireEvent.press(getByText('Earn Now'));

    expect(navigateBitlabs).toHaveBeenCalledWith({ magicReceipts: false, isIdVerified: true });
  });

  it('navigates to CPX Research when card is pressed', () => {
    const { useTapResearch } = require('../../../providers/tap-research-provider');
    const { useAds } = require('../../../hooks/query/useAds');

    useTapResearch.mockReturnValue({ placement: null });
    useAds.mockReturnValue({
      data: {
        surveys: [
          {
            offerwall: OfferwallType.cpx,
            order: 1,
            card_title: 'CPX Survey',
            card_icon_url: 'https://example.com/icon.png',
          },
        ],
      },
    });

    const { getByText } = renderWithCustomWrapper(<SurveysMiddleCard />);

    fireEvent.press(getByText('Earn Now'));

    expect(navigateCpxResearch).toHaveBeenCalledWith({
      userId: 'test-user-id',
      email: 'test@example.com',
      username: 'test-username',
      isIdVerified: true,
    });
  });

  it('displays promo bonus when survey has active promo', () => {
    const { useTapResearch } = require('../../../providers/tap-research-provider');
    const { useAds } = require('../../../hooks/query/useAds');

    useTapResearch.mockReturnValue({ placement: null });
    useAds.mockReturnValue({
      data: {
        surveys: [
          {
            offerwall: OfferwallType.bitlabs,
            order: 1,
            card_title: 'Bitlabs Survey',
            card_icon_url: 'https://example.com/icon.png',
            promo_data: {
              start_date: '2023-01-01T00:00:00Z',
              end_date: '2025-12-31T23:59:59Z',
              bonus_amount: 2,
            },
          },
        ],
      },
    });

    const { getByText } = renderWithCustomWrapper(<SurveysMiddleCard />);

    expect(getByText('2x bonus')).toBeTruthy();
  });
});
