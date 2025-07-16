import { createContext, useContext } from 'react';
import { PromptType } from '../types/prompts';

interface PromptContextType {
  setPromptWithDelay: (type: PromptType, delay?: number) => void;
  closePrompt: () => void;
  currentPrompt?: PromptType;
}

const defaultContextValue: PromptContextType = {
  setPromptWithDelay: () => {},
  closePrompt: () => {},
};

export const PromptContext = createContext<PromptContextType>(defaultContextValue);

export const usePromptContext = () => useContext(PromptContext);
