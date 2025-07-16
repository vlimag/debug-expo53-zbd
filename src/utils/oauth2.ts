/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { OAUTH2_NON_LOGGED_USER } from '../constants/oauth2';
import { QR_OAUTH2_ROUTE } from '../constants/routes';
import { navigate } from '../router/navigation-service';

type OAuth2Props = {
  QRCodeZClient: string;
  hash: string;
  oauth2Code: string;
};

export const setOAuth2Props: (...args: Array<any>) => any = async (params: OAuth2Props) => {
  await AsyncStorage.setItem(OAUTH2_NON_LOGGED_USER, JSON.stringify(params));
};

const getOAuth2Props: (...args: Array<any>) => any = async () =>
  JSON.parse(await AsyncStorage.getItem(OAUTH2_NON_LOGGED_USER));

const removeOAuth2Props: (...args: Array<any>) => any = async () =>
  await AsyncStorage.removeItem(OAUTH2_NON_LOGGED_USER);

export const handleIsOauthFlow: (...args: Array<any>) => any = async () => {
  const oauth2props: OAuth2Props = await getOAuth2Props();

  if (oauth2props) {
    await removeOAuth2Props();
    navigate(QR_OAUTH2_ROUTE, { ...oauth2props });
  }
};
