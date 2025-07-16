import React from 'react';
import { fireEvent } from '@testing-library/react-native';

// Hooks
import { usePromptConfig } from '../../hooks/query/usePrompts';

// Contexts
import { usePromptContext } from '../../contexts/prompts';

// Components
import { RatePrompt } from '../../components/prompts/rate';

// Constants
import { RATE_PROMPT, RATE_PROMPT_SKIP } from '../../constants/tests';
import { renderWithProviders } from '../../../.jest/store';

// Mock hooks
jest.mock('../../hooks/query/usePrompts', () => ({
  usePromptConfig: jest.fn(),
}));
jest.mock('../../contexts/prompts', () => ({
  usePromptContext: jest.fn(),
}));

describe('RatePrompt Component Tests', () => {
  const savePostReview = jest.fn();
  const closePrompt = jest.fn();
  const setPromptWithDelay = jest.fn();

  beforeEach(() => {
    (usePromptConfig as jest.MockedFunction<typeof usePromptConfig>).mockReturnValue({
      savePostReview,
      ratePrompt: false,
      setRated: jest.fn(),
    });
    (usePromptContext as jest.MockedFunction<typeof usePromptContext>).mockReturnValue({
      closePrompt,
      setPromptWithDelay,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('Component renders', async () => {
    const component = <RatePrompt show={true} />;
    const { findByTestId } = renderWithProviders(component);
    const heroCard = await findByTestId(RATE_PROMPT);
    expect(heroCard).toBeDefined();
  });

  test('Pressing Skip button triggers savePostReview and closePrompt', async () => {
    const component = <RatePrompt show={true} />;
    const { findByTestId } = renderWithProviders(component);
    const skipButton = await findByTestId(RATE_PROMPT_SKIP);
    fireEvent.press(skipButton);

    expect(savePostReview).toHaveBeenCalledWith({ ctaClick: 'skip' });
    expect(closePrompt).toHaveBeenCalled();
  });
});
