/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
export const TOUCHID = 'TouchID';

export const FACEID = 'FaceID';

export const BOTH = 'TouchId or FaceId';

export const BIO_ID_ENABLED = 'bioIdEnabled';
// NOTE: these messages are from links below
// iOS: https://github.com/expo/expo/blob/master/packages/expo-local-authentication/ios/EXLocalAuthentication/EXLocalAuthentication.m#L133-L156
// Android: https://github.com/expo/expo/blob/master/packages/expo-local-authentication/android/src/main/java/expo/modules/localauthentication/LocalAuthenticationModule.java#L220-L243
const AUTHENTICATION_FAILED = 'authentication_failed';
const APP_CANCEL = 'app_cancel';
const USER_CANCELED = 'user_cancel';
const SYSTEM_CANCELED = 'system_cancel';
const PASSCODE_NOT_SET = 'passcode_not_set';
const NOT_AVAILABLE = 'not_available';
const NOT_ENROLLED = 'not_enrolled';
const TIMEOUT = 'timeout';
const LOCKOUT = 'lockout';
const USER_FALLBACK = 'user_fallback';
const INVALID_CONTEXT = 'invalid_context';
const NO_SPACE = 'no_space';
const UNABLE_TO_PROCESS = 'unable_to_process';

export const TOUCH_ID_ERR = {
  AUTHENTICATION_FAILED,
  APP_CANCEL,
  USER_CANCELED,
  SYSTEM_CANCELED,
  PASSCODE_NOT_SET,
  NOT_AVAILABLE,
  NOT_ENROLLED,
  TIMEOUT,
  LOCKOUT,
  USER_FALLBACK,
  INVALID_CONTEXT,
  NO_SPACE,
  UNABLE_TO_PROCESS,
};

export const TOUCH_ID_ERR_MSG: Record<string, any> = {
  [AUTHENTICATION_FAILED]: 'Failed to authenticate',
  [APP_CANCEL]: 'App canceled',
  [USER_CANCELED]: 'Authentication canceled',
  [SYSTEM_CANCELED]: 'System canceled authentication',
  [PASSCODE_NOT_SET]: 'Passcode not set',
  [NOT_AVAILABLE]: 'Biometric ID is not currently available',
  [NOT_ENROLLED]: 'Biometric ID is not enrolled, please enabled it in settings',
  [TIMEOUT]: 'Biometric ID timeout',
  [LOCKOUT]: 'Biometric ID lockout',
  [USER_FALLBACK]: 'Use fallback method',
  [INVALID_CONTEXT]: 'Invalid context',
  [NO_SPACE]: 'No more space available',
  [UNABLE_TO_PROCESS]: 'Unable to process',
};
