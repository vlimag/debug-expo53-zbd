// Actions
import { SET_MUST_RETRY_FINGERPRINT, SET_RETRYING_FINGERPRINT } from '../constants/actions';

// Types
import { Action } from '../types/redux';

/**
 * the ipAddress here only matters when the flag is true, meaning we blocked the user in magneto
 * and we passed in the IP address that was used. before we hit fingerprint again the IP address must change
 * and we use this ipAddress variable to compare against the new IP which is retrieved when the user
 * hits "Try again"
 */
export const setMustRetryFingerprint = (flag: boolean, ipAddress?: string): Action => ({
  type: SET_MUST_RETRY_FINGERPRINT,
  payload: { flag, ipAddress },
});

export const setRetryingFingerprint = (flag: boolean): Action => ({
  type: SET_RETRYING_FINGERPRINT,
  payload: { flag },
});
