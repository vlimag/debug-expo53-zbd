export interface PostAppReview {
  rating?: number;
  ctaClick: string;
}

export interface PromptConfigResponse {
  success: boolean;
  data: {
    ratePrompt: {
      show: boolean;
      message: string;
      success: boolean;
    };
  };
}

export enum PromptType {
  None = 'NONE',
  Rate = 'RATE',
  Usage = 'USAGE',
}

export interface PromptContext {
  currentPrompt: PromptType;
  setCurrentPrompt: (prompt: PromptType) => void;
}
