import * as React from 'react';
import { renderWithProviders as render } from '../../../../.jest/store';
import { OnboardingQuestDetailsScreen } from '../../../screens';
import { ONBOARDING_QUEST_DETAILS_WRAPPER_ID } from '../../../constants/tests';

jest.setTimeout(30000);
describe('Onboarding Quest Details Screen Tests', () => {
  test('Component renders', async () => {
    const component = (
      <OnboardingQuestDetailsScreen
        route={{
          // @ts-ignore
          params: { quest: { offersData: { bonus_amount: 0, remaining_to_qualify: 0, required_to_qualify: 0 } } },
        }}
      />
    );
    const { findByTestId } = render(component);
    const wrapperView = await findByTestId(ONBOARDING_QUEST_DETAILS_WRAPPER_ID);
    expect(wrapperView).toBeDefined();
  });
});
