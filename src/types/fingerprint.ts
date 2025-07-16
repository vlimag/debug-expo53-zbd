export type VisitorData = {
  visitorId: string;
  vendorRequestId: string;
  timestamp: string;
};

export type FingerprintRootType = {
  mustRetryFingerprint: boolean;
  /**
   * the IP address the user used to hit magneto
   * we compare against this IP address before hitting fingerprint
   */
  ipAddress: string | null;
  retryingFingerprint: boolean;
};
