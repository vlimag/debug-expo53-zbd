import React, { ReactNode, useState } from 'react';
import { usePromptConfig } from '../hooks/query/usePrompts';
import { PromptType } from '../types/prompts';
import { PromptContext } from '../contexts/prompts';
import { RatePrompt } from '../components/prompts/rate';
import { UsagePrompt } from '../components/prompts/usage';

interface PromptProviderProps {
  children: ReactNode;
}

export const PromptProvider: React.FC<PromptProviderProps> = ({ children }) => {
  const { ratePrompt, setRated } = usePromptConfig();
  const [currentPrompt, setCurrentPrompt] = useState<PromptType>(PromptType.None);

  const setPromptWithDelay = (type: PromptType, delay: number = 1500) => {
    setTimeout(() => {
      switch (type) {
        case PromptType.Rate:
          ratePrompt && setCurrentPrompt(PromptType.Rate);
          setRated(true);
          break;
        case PromptType.Usage:
          setCurrentPrompt(PromptType.Usage);
          break;
        default:
          break;
      }
    }, delay);
  };

  const closePrompt = () => setCurrentPrompt(PromptType.None);

  const value = { setPromptWithDelay, currentPrompt, closePrompt };

  return (
    <PromptContext.Provider value={value}>
      <RatePrompt show={currentPrompt === PromptType.Rate} />
      <UsagePrompt show={currentPrompt === PromptType.Usage} />
      {children}
    </PromptContext.Provider>
  );
};
