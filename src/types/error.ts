export type ErrorType = {
  errorString?: string;
  message?: string;
  title?: string;
  attemptedPlatformCall?: boolean;
  clientCustomToast?: string;
  clientAction?: string;
  clientErrorMessage?: string;
  authPlatformErrorCode?: string;
  route?: string;
  method?: string;
  code?: string | number;
  clientRoute?: string;
  errorCode?: string;
  hideToast?: boolean;
  unsupportedRegion?: boolean;
  error?: unknown;
};

export enum BlockedErrorCodes {
  BlockedGeneral = 'blocked_general',
  BadConnection = 'bad_connection',
  Suspended = 'suspended',
  BlockedByDisclosures = 'blocked_terms',
}
