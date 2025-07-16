/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

// Utils
import { navigate } from '../router/navigation-service';

// Constants
import { REFERRAL_PARAMS, SOCIAL_AUTH_PARAMS } from '../constants/dynamic-links';
import { QR_AUTH_ROUTE } from '../constants/routes';

type SocialAuthProps = {
  QRCodeZClient: string;
  hash: string;
};

export const setReferralParams: (...args: Array<any>) => any = async (name: string) =>
  await AsyncStorage.setItem(REFERRAL_PARAMS, name);

export const getReferralParams: (...args: Array<any>) => any = async (): Promise<string> =>
  await AsyncStorage.getItem(REFERRAL_PARAMS);

export const removeReferralParams: (...args: Array<any>) => any = async (): Promise<void> =>
  await AsyncStorage.removeItem(REFERRAL_PARAMS);

export const setSocialAuthParams: (...args: Array<any>) => any = async (params: string) =>
  await AsyncStorage.setItem(SOCIAL_AUTH_PARAMS, JSON.stringify(params));

export const getSocialAuthParams: (...args: Array<any>) => any = async (): Promise<object> =>
  JSON.parse(await AsyncStorage.getItem(SOCIAL_AUTH_PARAMS));

export const removeSocialAuthParams: (...args: Array<any>) => any = async (): Promise<void> =>
  await AsyncStorage.removeItem(SOCIAL_AUTH_PARAMS);

export const handleIsSocialAuthFlow: (...args: Array<any>) => any = async () => {
  const authParams: SocialAuthProps = await getSocialAuthParams();

  if (authParams) {
    await removeSocialAuthParams();
    navigate(QR_AUTH_ROUTE, { ...authParams, isBotBtn: true });
  }
};
