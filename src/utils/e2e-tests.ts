import { IS_E2E, TROG } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Constants
import { isProd, isQaApp } from '../config/env';
import { GOOGLE_CLIENT_ID } from '../config/oauth';
import { E2E_BYPASS_VERIFY_EMAIL, E2E_BYPASS_VERIFY_EMAIL_2 } from '../../e2e/test/constants';

const E2E_BDAY_STORAGE_KEY = 'e2e-bday-enabled-key';

const isE2EUser = ({ email }: { email: string }) =>
  email?.includes(E2E_BYPASS_VERIFY_EMAIL) || email?.includes(E2E_BYPASS_VERIFY_EMAIL_2);

export const setE2EBdayEnabled = async () => await AsyncStorage.setItem(E2E_BDAY_STORAGE_KEY, 'true');

export const removeE2EBdayEnabled = async () => await AsyncStorage.removeItem(E2E_BDAY_STORAGE_KEY);

export const getE2EBdayCheckEnabled = async () => await AsyncStorage.getItem(E2E_BDAY_STORAGE_KEY);

export const shouldApplyE2EMocks = () => IS_E2E && isQaApp && !isProd;

export const shouldApplyE2EMocksWithEmail = ({ email }: { email: string }) =>
  isE2EUser({ email }) && shouldApplyE2EMocks();

export const isProwlerUser = ({ email }: { email: string }) => email === 'vitor+prowlere2e@zebedee.io';

export const getE2EOAuthData = async () =>
  await (
    await fetch('https://www.googleapis.com/oauth2/v4/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `client_id=${GOOGLE_CLIENT_ID}&refresh_token=${TROG}&grant_type=refresh_token`,
    })
  ).json();
