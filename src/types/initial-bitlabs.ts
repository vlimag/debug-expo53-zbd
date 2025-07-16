import { ReactNode, Dispatch } from 'react';

export type InitialBitlabsCardType = {
  title: ReactNode;
  description: ReactNode;
  checkboxValue: boolean;
  onCheckboxChange?: Dispatch<boolean>;
  testID: string;
  isLightTheme: boolean;
  checkboxLabel: string;
};
