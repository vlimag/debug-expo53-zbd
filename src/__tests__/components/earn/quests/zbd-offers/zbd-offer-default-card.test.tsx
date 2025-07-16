import React from 'react';

// Jest
import { renderWithProviders } from '../../../../../../.jest/store';

// Components
import { ZbdOfferDefaultCard } from '../../../../../components/earn/quests/zbd-offers/zbd-offer-default-card';
import { QUEST_DEFAULT_CARD_WRAPPER_ID } from '../../../../../constants/tests';

describe('ZbdOfferDefaultCard', () => {
  it('renders without crashing', async () => {
    const { findByTestId } = renderWithProviders(
      <ZbdOfferDefaultCard title="test" description="test" amountSats={0} image={null} onOfferClick={() => {}} />
    );
    const googleBtn = await findByTestId(QUEST_DEFAULT_CARD_WRAPPER_ID);
    expect(googleBtn).toBeDefined();
  });
});
