// Constants
import { AFFILIATE_ROUTE, OFFERS_ACTIVITY_ROUTE, PROFILE_ROUTE } from './routes';

export const PASSBASE = 'passbase';

export const PROVIDER_TYPE = {
  PASSBASE,
};

export const USER_VERIFICATION_STATUS_PROCESSING = 'processing';

export const USER_VERIFICATION_STATUS_REJECTED = 'rejected';

export const USER_VERIFICATION_STATUS_APPROVED = 'approved';

export const POLL_STATUS_INTERVAL = 10000;

export const PASS_KYC_SCREEN = 'PassKycScreen';

export const HAS_ID_VERIFIED_KEY = 'HAS_ID_VERIFIED_KEY';

export enum VerificationState {
  Processing = USER_VERIFICATION_STATUS_PROCESSING,
  Rejected = USER_VERIFICATION_STATUS_REJECTED,
  Approved = USER_VERIFICATION_STATUS_APPROVED,
}

export enum IdVerificationNavigationOriginEnum {
  ReferralsScreen = AFFILIATE_ROUTE,
  OffersActivityScreen = OFFERS_ACTIVITY_ROUTE,
  ProfileScreen = PROFILE_ROUTE,
}
