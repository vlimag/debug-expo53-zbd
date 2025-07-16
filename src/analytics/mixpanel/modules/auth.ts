import { NativeModules, Platform } from 'react-native';

// Utils & Services
import * as Mixpanel from '../service';
import { capitalize } from '../../../utils/string';
import { getAdId } from '../../../utils/analytics';
import { getAppsFlyerProps } from '../../../services/appsflyer';
import { getVisitorIdFromAPIHeader } from '../../../services/api';
import { getReferralParams, removeReferralParams } from '../../../utils/dynamic-links';
import LogRocket from '@logrocket/react-native';

// Constants
import {
  FETCH_USER_SUCCESS,
  LOGIN_ERROR,
  LOGIN_SUCCESS,
  LOGIN_SUCCESS_WITHOUT_2FA,
  LOGOUT,
  OAUTH_ERROR,
  OAUTH_SUCCESS,
  OAUTH_SUCCESS_WITHOUT_2FA,
  SIGN_UP_ERROR,
  SIGN_UP_SUCCESS,
} from '../../../constants/actions';
import { PLATFORM_ANDROID, PLATFORM_IOS } from '../../../constants/platform';
import { EventProviders, NO_PLARFORM_MSG } from '../../../constants/analytics';
import { EMAIL_TYPE } from '../../../constants/fcm-events';

// Events
import {
  trackSignIn,
  trackSignOut,
  trackSignUp,
  AUTH_METHOD_EMAIL,
  trackAuthAttempt,
  trackSignUpOld,
  trackSignInOld,
  AuthType,
  AuthMethod,
  AuthResult,
} from '../events';

// Types
import { UserType } from '../../../types/account/user';

const ZBD_USER_ID = Mixpanel.aliasDistinctId;
const PHONE_LANGUAGE = 'phone_language';
const SIGN_IN = 'SignIn';
const SIGN_UP = 'SignUp';
const OAUTH = 'OAuth';

type AuthParams = {
  authType: AuthType;
  authResult: AuthResult;
  auth_visitor_id?: string;
  authMethod: AuthMethod;
  auth_email?: string;
  authPlatformErrorMessage?: string;
  authPlatformErrorCode?: string | number;
  attemptedPlatformCall?: boolean;
  clientRoute?: string;
  clientAction?: string;
  zbd_user_id?: string;
  gamertag?: string;
  clientCustomToast?: string;
  clientErrorMessage?: string;
};

const initialSettings = async (user) => {
  const language = (
    Platform.OS === PLATFORM_IOS
      ? NativeModules.SettingsManager.settings.AppleLocale || NativeModules.SettingsManager.settings.AppleLanguages[0]
      : NativeModules.I18nManager.localeIdentifier
  )?.split('_')?.[0];

  // Identify user in LogRocket
  LogRocket.identify(user.id, {
    name: user.username,
    email: user.email,
    avatar: user.image,
    isEmailVerified: user.isEmailVerified,
    isIdVerified: user.isIdVerified,
    platform: Platform.OS,
  });

  await Mixpanel.identify(user.id);
  const appsFlyerProps = await getAppsFlyerProps();
  const adId = await getAdId();

  // Identify user in Mixpanel
  await Mixpanel.setProfileProps({
    $avatar: user.image,
    $name: user.username,
    zbd_username: user.username,
    zbd_user_id: user.id,
    is_email_verified: user.isEmailVerified,
    is_id_verified: user.isIdVerified,
    [Platform.OS === PLATFORM_ANDROID ? 'GAID' : 'IDFA']: adId,
    ...appsFlyerProps,
  });
  await Mixpanel.registerSuperProp('appsflyer_sdk_uuid', appsFlyerProps?.appsflyer_sdk_uuid as string);
  await Mixpanel.registerSuperProp(ZBD_USER_ID, user.id);
  await Mixpanel.registerSuperProp(PHONE_LANGUAGE, language || 'not_set');
  await Mixpanel.registerSuperProp('event_source', 'ZBD App');
  await Mixpanel.registerSuperProp(Platform.OS === PLATFORM_ANDROID ? 'GAID' : 'IDFA', adId);
  Mixpanel.flush();
};

const trackLoginEvents = async (signInMethod: string, user: UserType, twoFactorUsed: boolean) => {
  await initialSettings(user);
  const visitorIdFromHeaders = getVisitorIdFromAPIHeader();
  const referralParams = await getReferralParams();
  const parsedParams = referralParams ? JSON.parse(referralParams) : {};

  const signInParams = {
    authType: signInMethod === AUTH_METHOD_EMAIL ? SIGN_IN : OAUTH,
    authMethod: signInMethod,
    authResult: 'Success',
    twoFactorUsed,
    zbd_user_id: user.id,
    auth_email: user.email,
    auth_visitor_id: visitorIdFromHeaders,
    ...parsedParams,
  };

  trackSignIn({
    ...signInParams,
    signInMethod,
    twoFactorUsed,
    analyticsTargets: [EventProviders.MixPanel, EventProviders.AppsFlyer, EventProviders.Firebase],
  });
  // Keeping this for backward compatibility
  // DEPRECATED: To be removed in the future
  trackSignInOld({
    ...signInParams,
    zbd_user_id: user.id,
    id: user.id,
    gamertag: user.username,
    email: user.email,
    signInMethod,
    analyticsTargets: [EventProviders.Firebase],
    type: signInMethod === AUTH_METHOD_EMAIL ? EMAIL_TYPE : signInMethod,
  });
  trackAuthAttempt(signInParams);
  await removeReferralParams();
};

const trackRegisterEvents = async (signUpMethod, user) => {
  await initialSettings(user);
  const params: AuthParams = {
    authType: signUpMethod === AUTH_METHOD_EMAIL ? SIGN_UP : OAUTH,
    authMethod: signUpMethod,
    authResult: 'Success',
  };
  const visitorIdFromHeaders = getVisitorIdFromAPIHeader();
  try {
    const referralParams = await getReferralParams();
    const parsedParams = referralParams ? JSON.parse(referralParams) : {};
    const signUpParams = {
      signUpMethod,
      zbd_user_id: user.id,
      gamertag: user.username,
      auth_visitor_id: visitorIdFromHeaders,
      auth_email: user.email,
      email: user.email, // deprecated / to be removed in the future - update marketing before doing so
      ...parsedParams,
    };
    trackSignUp({
      ...signUpParams,
      analyticsTargets: [
        EventProviders.MixPanel,
        EventProviders.AppsFlyer,
        EventProviders.Firebase,
        EventProviders.Facebook,
      ],
    });
    // Keeping this for backward compatibility
    // DEPRECATED: To be removed in the future
    trackSignUpOld({
      ...signUpParams,
      id: user.id,
      analyticsTargets: [EventProviders.Firebase],
      type: signUpMethod === AUTH_METHOD_EMAIL ? EMAIL_TYPE : signUpMethod,
    });
    await removeReferralParams();
  } catch (err) {
    console.log(err);
  }
  trackAuthAttempt(params);
};

const trackSignOutEvents = async ({ sign_out_reason }) => {
  await Mixpanel.unregisterSuperProp(ZBD_USER_ID);
  await Mixpanel.unregisterSuperProp(PHONE_LANGUAGE);
  await Mixpanel.setProfile({});
  Mixpanel.flush();
  trackSignOut({ sign_out_reason });
};

export const authAnalytics = {
  [LOGIN_SUCCESS]: ({ payload: user }) => trackLoginEvents(AUTH_METHOD_EMAIL, user, true),
  [LOGIN_SUCCESS_WITHOUT_2FA]: ({ payload: user }) => trackLoginEvents(AUTH_METHOD_EMAIL, user, false),
  [LOGIN_ERROR]: ({ payload }) => {
    const visitorId = getVisitorIdFromAPIHeader();
    const params: AuthParams = {
      authType: SIGN_IN,
      authResult: 'Failure',
      auth_visitor_id: visitorId as string,
      authMethod: AUTH_METHOD_EMAIL,
      auth_email: payload?.data?.email || '',
      authPlatformErrorMessage: payload?.error?.message || NO_PLARFORM_MSG,
      authPlatformErrorCode: payload?.error?.errorCode,
      attemptedPlatformCall: true,
      clientRoute: payload?.error?.clientRoute || '',
      clientAction: payload?.error?.clientAction || '',
    };
    trackAuthAttempt(params);
  },
  [SIGN_UP_ERROR]: ({ payload }) => {
    const visitorId = getVisitorIdFromAPIHeader();
    const params: AuthParams = {
      authType: SIGN_UP,
      authResult: 'Failure',
      auth_visitor_id: visitorId as string,
      attemptedPlatformCall: true,
      authMethod: AUTH_METHOD_EMAIL,
      clientRoute: payload?.error?.clientRoute || '',
      clientAction: payload?.error?.clientAction || '',
      authPlatformErrorMessage: payload?.error?.message || NO_PLARFORM_MSG,
      authPlatformErrorCode: payload?.error?.errorCode,
      auth_email: payload?.data?.email || '',
    };
    trackAuthAttempt(params);
  },
  [OAUTH_SUCCESS]: ({ payload: user, meta: { oauthProvider, isNewUser } }) => {
    // Since we use lowercase characters for oauthProvider constants, capitalize them for a valid event property
    if (!isNewUser) {
      trackLoginEvents(capitalize(oauthProvider), user, user.is2faEnabled);
    } else {
      trackRegisterEvents(capitalize(oauthProvider), user);
    }
  },
  [OAUTH_SUCCESS_WITHOUT_2FA]: ({ payload: user, meta: { oauthProvider, isNewUser } }) => {
    if (!isNewUser) {
      trackLoginEvents(capitalize(oauthProvider), user, false);
    } else {
      trackRegisterEvents(capitalize(oauthProvider), user);
    }
  },
  [OAUTH_ERROR]: ({ payload }) => {
    const visitorId = getVisitorIdFromAPIHeader();
    const params: AuthParams = {
      authType: OAUTH,
      authResult: 'Failure',
      auth_visitor_id: visitorId as string,
      authMethod: payload?.oauthProvider,
      auth_email: payload?.data?.email || '',
      clientRoute: payload?.error?.clientRoute || '',
      clientAction: payload?.error?.clientAction || '',
      clientCustomToast: payload?.error?.clientCustomToast || '',
      clientErrorMessage: payload?.error?.clientErrorMessage || '',
      authPlatformErrorCode: payload?.error?.errorCode,
      authPlatformErrorMessage: payload?.error?.attemptedPlatformCall ? payload?.error?.message || NO_PLARFORM_MSG : '',
    };
    trackAuthAttempt(params);
  },
  [FETCH_USER_SUCCESS]: ({ payload: user }) => {
    Mixpanel.identifyProfile(user);
  },
  [SIGN_UP_SUCCESS]: ({ payload: user }) => {
    trackRegisterEvents(AUTH_METHOD_EMAIL, user);
  },
  [LOGOUT]: ({ payload }) => {
    trackSignOutEvents({ sign_out_reason: payload?.signOutReason || '' });
  },
};
