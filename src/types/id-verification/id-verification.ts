import type { ErrorType } from '../error';

export type IdVerificationRootType = {
  isFetching: boolean;
  error: ErrorType | null | undefined;
  status: string | null | undefined;
  provider: string | null | undefined;
  localIsProcessing: boolean;
  hitMaxAttempts: boolean;
};

export type IdVerificationFinishType = {
  identityAccessKey: string;
};

export type IdVerificationLocation = 'Personal' | 'Linked Accounts';
