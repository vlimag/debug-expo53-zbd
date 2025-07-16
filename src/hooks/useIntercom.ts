import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import Intercom from '@intercom/intercom-react-native';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Utils & Services
import { getAdId, getLoggedInterconIdentified, setLoggedInterconIdentified } from '../utils/analytics';
import { getAppsFlyerProps } from '../services/appsflyer';
import { getVisitorData } from '../utils/get-visitor-data';

// Selectors
import { selectAppsflyerProps } from '../selectors/appSetting';
import {
  select2faEnabled,
  selectAccountCreatedAt,
  selectAccountOauthType,
  selectAccountUpdatedAt,
  selectAccountUserId,
  selectAccountUsername,
  selectAccountWalletId,
  selectEmailVerified,
  selectIdVerified,
  selectProfileImgSrc,
  selectUserEmail,
  selectUserFullname,
  selectUserType,
} from '../selectors/account';
import { selectWalletBalance } from '../selectors/wallet';

// Constants
import { PLATFORM_ANDROID, PLATFORM_IOS } from '../constants/platform';
import { INTERCOM_LOGIN } from '../constants/notification';

export const useIntercom = () => {
  const appsflyerProps = useSelector(selectAppsflyerProps);
  const userId = useSelector(selectAccountUserId);
  const email = useSelector(selectUserEmail);
  const createdAt = useSelector(selectAccountCreatedAt);
  const updatedAt = useSelector(selectAccountUpdatedAt);
  const name = useSelector(selectUserFullname);
  const username = useSelector(selectAccountUsername);
  const isEmailVerified = useSelector(selectEmailVerified);
  const is2faEnabled = useSelector(select2faEnabled);
  const isIdVerified = useSelector(selectIdVerified);
  const image = useSelector(selectProfileImgSrc)?.uri;
  const userType = useSelector(selectUserType);
  const oauthType = useSelector(selectAccountOauthType);
  const userWalletId = useSelector(selectAccountWalletId);
  const walletBalance = useSelector(selectWalletBalance);

  const getBaseAttributes = useCallback(async (): Promise<{
    appsflyer_id?: string;
    media_source?: string;
    campaign?: string;
    visitorId?: string;
    gaid?: string;
    idfa?: string;
  }> => {
    const appsflyer = await getAppsFlyerProps();
    const adId = await getAdId();
    const { visitorId } = await getVisitorData();

    return {
      visitorId,
      gaid: PLATFORM_ANDROID === Platform.OS ? adId : undefined,
      idfa: PLATFORM_IOS === Platform.OS ? adId : undefined,
      appsflyer_id: appsflyer?.appsflyer_sdk_uuid as string,
      media_source: appsflyerProps?.af_latest_media_source,
      campaign: appsflyerProps?.af_latest_campaign,
    };
  }, []);
  const initAnonIntercom = useCallback(async () => {
    const hasLoggedIn = await AsyncStorage.getItem(INTERCOM_LOGIN);
    if (hasLoggedIn === 'true') return;
    const baseAttributes = await getBaseAttributes();
    await Intercom.loginUnidentifiedUser();
    await Intercom.updateUser({
      customAttributes: baseAttributes,
    });
    await AsyncStorage.setItem(INTERCOM_LOGIN, 'true');
  }, []);
  const identifiedAttributes = {
    createdAt,
    updatedAt,
    name,
    username,
    isEmailVerified,
    isIdVerified,
    is2faEnabled,
    image,
    oauthType,
    userType,
    userWalletId,
    walletBalance: walletBalance / 1000,
  };
  const initUserIntercom = useCallback(async () => {
    const baseAttributes = await getBaseAttributes();
    const isLoggedIn = await getLoggedInterconIdentified();
    if (!isLoggedIn) {
      setLoggedInterconIdentified();
      Intercom.loginUserWithUserAttributes({
        email,
        userId,
      });
    }
    await Intercom.updateUser({
      customAttributes: { ...baseAttributes, ...identifiedAttributes },
    });
  }, [userId, email, identifiedAttributes]);

  return {
    initAnonIntercom,
    initUserIntercom,
  };
};
