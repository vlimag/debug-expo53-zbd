import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { ThemeProvider } from 'styled-components/native';

// Contexts
import { usePromptContext } from '../../../contexts/prompts';

// Components
import { UsagePrompt } from '../../../components/prompts/usage';

// Constants
import { USAGE_PROMPT, USAGE_PROMPT_SKIP } from '../../../constants/tests';

jest.mock('../../../contexts/prompts', () => ({
  usePromptContext: jest.fn(),
}));

const mockTheme = {
  colors: {
    textPrimary: '#000',
  },
};

describe('TrackUsage Prompt Component Tests', () => {
  const closePrompt = jest.fn();

  beforeEach(() => {
    // @ts-ignore
    (usePromptContext as jest.MockedFunction<typeof usePromptContext>).mockReturnValue({
      closePrompt,
    });
  });

  afterEach(() => {
    closePrompt.mockClear();
  });

  test('Component renders', async () => {
    const component = (
      <ThemeProvider theme={mockTheme}>
        <UsagePrompt show={true} />
      </ThemeProvider>
    );
    const { findByTestId } = render(component);
    const heroCard = await findByTestId(USAGE_PROMPT);
    expect(heroCard).toBeDefined();
  });

  test('Pressing Skip button triggers and closePrompt', async () => {
    const { findByTestId } = render(
      <ThemeProvider theme={mockTheme}>
        <UsagePrompt show={true} />
      </ThemeProvider>
    );
    const skipButton = await findByTestId(USAGE_PROMPT_SKIP);
    fireEvent.press(skipButton);

    expect(closePrompt).toHaveBeenCalled();
  });
});
