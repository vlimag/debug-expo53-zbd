import * as React from 'react';

// Constants
import { ALL_OFFERS_SCREEN_ID } from '../../../../constants/tests';

// Utils
import { renderWithProviders as render } from '../../../../../.jest/store';

// Screen
import { AllOffersScreen } from '../../../../screens/ad-tech/zbd-offers/all-offers';

jest.mock('../../../../hooks/query/zbd-offers/useOffers', () => ({
  useOffers: jest.fn(() => ({
    data: {
      regularOffersFilteredAndSorted: [],
      fetchNextPage: jest.fn(),
      isFetchingNextPage: false,
      isLoadingOffers: false,
    },
  })),
}));

jest.setTimeout(30000);
describe('All Offers Screen Tests', () => {
  test('Component renders', async () => {
    const component = <AllOffersScreen />;
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(ALL_OFFERS_SCREEN_ID);
    expect(wrapperView).toBeDefined();
  });
});
