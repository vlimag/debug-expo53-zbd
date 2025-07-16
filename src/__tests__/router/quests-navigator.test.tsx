import React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Test utils
import { renderWithProviders } from '../../../.jest/store';

// Components
import { QuestsNavigator } from '../../router/quests-navigator';

// Constants
import {
  QUEST_NAVIGATOR_ID,
  USER_OFFERS_TAB_BUTTON_ID,
  USER_OFFERS_SCREEN_ID,
  ALL_OFFERS_SCREEN_ID,
} from '../../constants/tests';

jest.setTimeout(30000);

jest.mock('../../hooks/query/zbd-offers/useOffers', () => ({
  useOffers: jest.fn(() => ({
    data: {
      regularOffersFilteredAndSorted: [],
      fetchNextPage: jest.fn(),
      isFetchingNextPage: false,
      isLoadingOffers: false,
    },
  })),
}));

describe('QuestsNavigator', () => {
  it('renders without crashing', async () => {
    const { findByTestId } = renderWithProviders(<QuestsNavigator />);
    const wrapperView = await findByTestId(QUEST_NAVIGATOR_ID);
    expect(wrapperView).toBeDefined();
  });

  it('renders both tab screens', async () => {
    const { findByText } = renderWithProviders(<QuestsNavigator />);

    expect(await findByText('Find a quest')).toBeTruthy();
    expect(await findByText('Quest history')).toBeTruthy();
  });

  it('switches between tabs when pressed', async () => {
    const { findByTestId, getByTestId } = renderWithProviders(<QuestsNavigator />);

    const allOffersTab = await findByTestId('AllOffers-tab-button');
    expect(allOffersTab).toBeTruthy();

    const userOffersTab = getByTestId(USER_OFFERS_TAB_BUTTON_ID);
    fireEvent.press(userOffersTab);

    expect(userOffersTab).toBeTruthy();
  });

  it('renders correct screen components', async () => {
    const { getByTestId } = renderWithProviders(<QuestsNavigator />);

    expect(getByTestId(ALL_OFFERS_SCREEN_ID)).toBeTruthy();

    const userOffersTab = getByTestId(USER_OFFERS_TAB_BUTTON_ID);
    fireEvent.press(userOffersTab);

    const userOffersScreen = getByTestId(USER_OFFERS_SCREEN_ID);
    expect(userOffersScreen).toBeTruthy();
  });
});
