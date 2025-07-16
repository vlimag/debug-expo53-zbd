/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { setUser } from '@sentry/react-native';
import AppLovinMAX from 'react-native-applovin-max';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import analytics from '@react-native-firebase/analytics';

// Analytics
import { getAdId } from './analytics';
import * as Mixpanel from '../analytics/mixpanel/service';

// Constants
import { DELETE_REQUESTED, HAS_SIGNED_IN_CACHE } from '../constants/user';
import { RESTRICTED_FEATURES } from '../constants/compliance';
import { NO_SYMBOLS_REGEX } from '../constants/regex';
import { UNLEASH_USER_ID } from '../constants/unleash';
import { PLATFORM_ANDROID } from '../constants/platform';

// Utils
import { checkHasPushNotificationsEnabled } from './notification';

// Services
import CacheService from '../services/cache';
import { getAppsFlyerProps } from '../services/appsflyer';
import { setSingleContextField } from '../services/unleash';

// Selectors
import { selectAppSetting } from '../selectors/appSetting';

// Types
import { UserType } from '../types/account/user';
import { GetState } from '../types/redux';
import { ComplianceConfigType } from '../types/wallet/status-config';
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';

export const setHasUserRequestedDeletion: (...args: Array<any>) => any = async (state: string[]) =>
  await AsyncStorage.setItem(DELETE_REQUESTED, JSON.stringify(state));

export const getHasUserRequestedDeletion: (...args: Array<any>) => any = async (): Promise<any> =>
  JSON.parse(await AsyncStorage.getItem(DELETE_REQUESTED));

export const fullNameObjToString: (...args: Array<any>) => any = (fullName: Record<string, any>): string => {
  const { givenName, familyName } = fullName;
  let name;

  if (givenName && !familyName) {
    name = givenName;
  }

  if (familyName && !givenName) {
    name = familyName;
  }

  if (givenName && familyName) {
    name = `${givenName} ${familyName}`;
  }

  return name;
};

export const setHasSignedIn: (...args: Array<any>) => any = async () =>
  await AsyncStorage.setItem(HAS_SIGNED_IN_CACHE, 'true');

export const getHasSignedIn: (...args: Array<any>) => any = async (): Promise<string> =>
  await AsyncStorage.getItem(HAS_SIGNED_IN_CACHE);

export const generateRandomUsername: (...args: Array<any>) => any = (user: Record<string, any>) => {
  const defaultUsername = user.email && user.email.split('@')[0];
  const cleanUsername = (defaultUsername || '').replace(
    // eslint-disable-next-line no-useless-escape
    NO_SYMBOLS_REGEX,
    ''
  );

  const getRandomNum = () => Math.floor(Math.random() * 10);

  const randomNums = [getRandomNum(), getRandomNum()];
  // simple username randomizer
  return `${cleanUsername}${randomNums.join('')}`;
};

export const getEmailDomain = (email: string): string => email?.split('@')?.[1] || '';

export const getEmailUsername = (email: string): string => email?.split('@')?.[0] || '';

// Allowed Async routine
export const handleUserInitData = async (data: UserType, getState: GetState) => {
  try {
    const { image, username, email, id, userWalletId, isEmailVerified, isIdVerified } = data;
    CacheService.setUserId(id);
    const appsFlyerProps = await getAppsFlyerProps();
    const adId = await getAdId();

    // Setting user email for conversion measurement
    analytics().initiateOnDeviceConversionMeasurementWithEmailAddress(email);

    // Set user id for unleash context
    setSingleContextField(UNLEASH_USER_ID, id);
    // Set user for AppLovin
    AppLovinMAX.setUserId(id);
    const { userPropAnalytics } = selectAppSetting(getState()) || {};
    Mixpanel.setProfileProps({
      $avatar: image,
      $name: username,
      zbd_username: username,
      zbd_user_id: id,
      user_wallet_id: userWalletId,
      is_email_verified: isEmailVerified,
      is_id_verified: isIdVerified,
      [Platform.OS === PLATFORM_ANDROID ? 'GAID' : 'IDFA']: adId,
      push_subscription_status: await checkHasPushNotificationsEnabled(),
      ...userPropAnalytics,
      ...appsFlyerProps,
    });
    setUser({ id, username, email });
  } catch (error) {
    newRelicLog({
      eventName: 'app_handle_user_init_data_error',
      message: `[handleUserInitData] - Error setting user data: ${error}`,
      error,
      level: NewRelicLogLevel.Error,
      function: 'user/utils/handleUserInitData',
      zbdAppError: true,
    });
  }
};

export const checkCashoutRestrictions = ({ config, type }: { config: ComplianceConfigType; type: string }) => {
  const restrictions = config[RESTRICTED_FEATURES.CASHOUT_RESTRICTIONS];
  return Array.isArray(restrictions) ? restrictions.includes(type) : !restrictions;
};
