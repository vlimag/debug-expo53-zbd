import * as React from 'react';
import { View } from 'react-native';

// Constants
import { CUSTOM_OFFER_CARD_WRAPPER } from '../../../constants/tests';

// Utils
import { renderWithProviders } from '../../../../.jest/store';
import { CustomOfferStatus } from '../../../components/earn/custom-offers/custom-offer-status';

jest.setTimeout(30000);
describe('CustomOfferStatus Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <CustomOfferStatus status="bonus">
        <View />
      </CustomOfferStatus>
    );
    const { findByTestId } = renderWithProviders(component);
    const wrapperView = await findByTestId(CUSTOM_OFFER_CARD_WRAPPER);
    expect(wrapperView).toBeDefined();
  });
});
