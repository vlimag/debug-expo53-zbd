import type { ErrorType } from '../error';
import type { TwoFactorAuthType } from './two-factor-auth';

export type AccountRootType = {
  isFetching: boolean;
  isLoggingIn: boolean;
  twoFactorAuth: TwoFactorAuthType;
  data: Record<string, any>;
  error: ErrorType | null | undefined;
  country: string | null;
};
