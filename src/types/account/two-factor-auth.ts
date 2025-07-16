export type TwoFactorAuthType = {
  dataUrl: string;
  totpKey: string;
  isValidToken: boolean;
  user?: string;
  sessionId?: string;
  tempJWT?: string;
  userId?: string;
};

export type Validate2FATokenSuccessType = {
  isValidToken: boolean;
};

export type Create2FASuccessType = {
  dataUrl: string;
  totpKey: string;
};
