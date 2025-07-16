export const VISITOR_DATA = 'visitorData';

export const FINGERPRINT_DATE = 'last-fingerprint';

export const VISITOR_ID = 'visitor-id';
export const REQUEST_ID = 'request-id';
// specific request id header to be sent to platfotm
// with less generic name
export const FINGEPRINT_REQUEST_ID = 'fingerprint-request-id';

export const APPSFLYER_ID = 'appsflyer-id';

export const FINGERPRINT_TRIES_ON_ERROR = 5;

export const DUMMY_VISITOR_ID = 'visitoridnotavailable';
export const NUMBER_OF_DAYS_TO_REFRESH_FINGERPRINT = 7;
export const NUMBER_OF_HOURS_TO_REFRESH_FINGERPRINT_ON_SIGNIN = 12;

export enum ForceRetryFingerprintConditions {
  InvalidVisitor = 'Unable to validate visitor',
  BlockedGeneral = 'Blocked general.',
}
