export type Post2FAValidatePayloadType = {
  totpToken: string;
  userId?: string;
  sessionId?: string;
};

export type PostOAuthPayloadType = {
  uniqueDeviceId: string;
  oauthProvider: string;
  accessToken?: string;
  refreshToken?: string;
  accessTokenExpirationDate: string;
  tokenType?: string;
  data?: Record<string, any> | null | undefined;
};

export type PostCreateInvoicePayloadType = {
  amount: string;
  description: string;
  walletId: string;
};

export type PostCreateVoucherPayloadType = {
  amount: string;
  description: string;
  walletId: string;
  userId: string;
};

export type PostRedeemVoucherPayloadType = {
  code: string;
  walletId: string;
};

export type PostRevokeVoucherPayloadType = {
  code: string;
  walletId: string;
};

export type PostPayInvoicePayloadType = {
  walletId?: string;
  invoice?: string;
  description?: string;
  lnAddress?: string;
  amount?: string | number;
  disclosureIds?: number[];
};

export type PostProbeInvoicePayloadType = {
  destination: string;
  amount: string;
  invoice?: string;
};

export type PostValidateEmailVerification = {
  emailVerificationCode: string;
};

export type PostIdVerificationPassbaseProcessingType = {
  authKey?: string;
  code?: string;
};

export type PostRegisterUserFCMTokenType = {
  fcmToken: string;
  uniqueDeviceId: string;
};

export type PatchUserFCMTokenType = {
  fcmToken: string;
  uniqueDeviceId: string;
  isActive?: boolean;
};

export type BackupCodeValidatePayloadType = {
  userId: string;
  sessionId: string;
  backupCode: string;
};

export type PostLinkUserLNAddress = {
  type?: string;
  lnAddress: string;
};
