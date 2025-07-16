import React from 'react';

// Utils
import { renderWithProviders } from '../../../.jest/store';

// Components
import { OnboardingScreen } from '../../screens';
import { ONBOARDING_SCREEN_WRAPPER_ID } from '../../constants/tests';

describe('OnboardingScreen Tests', () => {
  it('renders without crashing', () => {
    const { findByTestId } = renderWithProviders(
      <OnboardingScreen trackOnboarding={jest.fn()} onOnboardingFinished={jest.fn()} />
    );

    const component = findByTestId(ONBOARDING_SCREEN_WRAPPER_ID);
    expect(component).toBeDefined();
  });
});
``;
