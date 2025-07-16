export type QRCodeAuthType = {
  type: string;
  hash: string;
  scope?: string;
  isBotBtn?: boolean;
  oauth2Code?: string;
  QRCodeZClient: string;
  shouldRedirect?: boolean;
};
