import { useCallback, useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { useSelector } from 'react-redux';

// Constants
import {
  BITLABS_TYPE,
  PLAYTIME_QUEST_TYPE,
  ADJOE_TYPE,
  TAP_TYPE,
  REVU_TYPE,
  FOR_YOU_CUSTOM_TYPE,
  FOR_YOU_CUSTOM_EVERFLOW_TYPE,
  SURVEYS_TYPE,
  TYR_TYPE,
  ADGATE_TYPE,
  MAF_TYPE,
  ZBD_ARCADE_TYPE,
  ZBD_OFFERS_TYPE,
  RECEIPTS_TYPE,
  ADJOE_NON_GAMING_TYPE,
  FWB_TYPE,
  PRIME_TYPE,
  CPX_TYPE,
  ADGEM_TYPE,
} from '../constants/earn';
import {
  WEB_VIEW_ROUTE,
  GAMING_ROUTE,
  SURVEYS_ROUTE,
  QUESTS_ROUTE,
  ADGATE_OFFERS_ROUTE,
  MYCHIPS_ROUTE,
  AFFILIATE_ROUTE,
  PASS_KYC_ROUTE,
} from '../constants/routes';
import { isAndroid } from '../constants/is-platform';
import { ZBD_WEB_ARCADE, ZBD_WEB } from '../constants/app-links';
import { UNLEASH_TYR } from '../constants/unleash';

// Utils
import { navigate } from '../router/navigation-service';
import { navigateBitlabs, navigateTapResearch, launchRevu, navigateCpxResearch, navigateAdgem } from '../utils/earn';
import { toastError } from '../utils/toast';
import { getPrimeUrl } from '../utils/prime';

// Selectors
import { selectAccountUserId, selectAccountUsername, selectIdVerified, selectUserEmail } from '../selectors/account';

// Services
import { launchAdjoePlaytime } from '../services/adjoe';
import { initTyrSDK, showTyrOffers } from '../services/tyr';
import { isToggleEnabled } from '../services/unleash';

// Hooks
import { usePreferences } from './query/usePreferences';
import { useAppsFlyerId } from './use-appsflyer-id';
import { useTapResearch } from '../providers/tap-research-provider';
import { useAdgate } from './useAdgate';
import { useFeatureFlag } from './query/useFeatureFlag';

// Types
import { OfferwallActionType, OfferwallLocationEnum } from '../types/earn';
import { OfferwallType } from '../types/earn/common';

export const useOfferwallAction = (data?: { location: OfferwallLocationEnum }) => {
  const userId = useSelector(selectAccountUserId);
  const email = useSelector(selectUserEmail);
  const username = useSelector(selectAccountUsername);
  const isIdVerified = useSelector(selectIdVerified);
  const { preferences } = usePreferences();
  const { appsflyerId } = useAppsFlyerId();
  const { placement } = useTapResearch();
  const { launchAdgate } = useAdgate();
  const { data: tyrUseSdk } = useFeatureFlag({ name: UNLEASH_TYR });
  const [isNativeQuests, setIsNativeQuests] = useState<boolean>(false);

  useEffect(() => {
    const checkNativeQuests = async () => {
      const toggleEnabled = await isToggleEnabled('feature_native_quests');
      setIsNativeQuests(toggleEnabled && isAndroid);
    };
    checkNativeQuests();
  }, []);

  const handleNavigate = useCallback(({ url, openExternal }: { url: string; openExternal: boolean }) => {
    if (openExternal) Linking.openURL(url);
    else navigate(WEB_VIEW_ROUTE, { uri: url });
  }, []);

  const handleClickCustom = useCallback((item: OfferwallActionType) => {
    handleNavigate({ url: item.custom_open_url, openExternal: item.custom_open_external });
  }, []);

  const handleClickCustomEverflow = useCallback((item: OfferwallActionType) => {
    const appendedParams = {
      sub1: userId,
      sub2: appsflyerId,
    };

    const url = `${item.custom_open_url}?${new URLSearchParams(appendedParams).toString()}`;

    handleNavigate({ url, openExternal: item.custom_open_external });
  }, []);

  useEffect(() => {
    if (tyrUseSdk && userId) initTyrSDK({ userId });
  }, [tyrUseSdk, userId]);

  const handleClickAdgate = useCallback(() => {
    if (isAndroid) navigate(ADGATE_OFFERS_ROUTE);
    else launchAdgate();
  }, [launchAdgate]);

  const handleClickPrime = useCallback(
    ({ isIdVerified }: { isIdVerified: boolean }) => {
      if (!isIdVerified) {
        return navigate(PASS_KYC_ROUTE, { navigationOrigin: OfferwallType.prime });
      }
      return Linking.openURL(getPrimeUrl({ userId }));
    },
    [userId]
  );

  const handleClick = useCallback(
    (item: OfferwallActionType) => {
      switch (item.type) {
        case BITLABS_TYPE:
          return navigateBitlabs({ isIdVerified, magicReceipts: false });
        case PLAYTIME_QUEST_TYPE:
          return navigate(GAMING_ROUTE);
        case ADJOE_TYPE:
          return launchAdjoePlaytime({ location: data?.location });
        case ADJOE_NON_GAMING_TYPE:
          return launchAdjoePlaytime({ location: data?.location, isGaming: false });
        case TAP_TYPE:
          return navigateTapResearch({ placement, isIdVerified });
        case REVU_TYPE:
          return launchRevu(userId);
        case FOR_YOU_CUSTOM_TYPE:
          return handleClickCustom(item);
        case FOR_YOU_CUSTOM_EVERFLOW_TYPE:
          return handleClickCustomEverflow(item);
        case SURVEYS_TYPE:
          return navigate(SURVEYS_ROUTE);
        case ADGEM_TYPE:
          return navigateAdgem({
            userId,
          });
        case TYR_TYPE:
          return showTyrOffers({ userId, useSdk: !!tyrUseSdk, appsflyerId });
        case ZBD_OFFERS_TYPE:
          if (!isNativeQuests) {
            return Linking.openURL(`${ZBD_WEB}/quests`);
          }
          return navigate(QUESTS_ROUTE);
        case ADGATE_TYPE:
          return handleClickAdgate();
        case RECEIPTS_TYPE:
          return navigateBitlabs({ isIdVerified, magicReceipts: true });
        case MAF_TYPE:
          // Mychips (by MAF)
          return navigate(MYCHIPS_ROUTE);
        case ZBD_ARCADE_TYPE:
          return Linking.openURL(ZBD_WEB_ARCADE);
        case FWB_TYPE:
          return navigate(AFFILIATE_ROUTE);
        case CPX_TYPE:
          return navigateCpxResearch({ userId, email, username, isIdVerified });
        case PRIME_TYPE:
          return handleClickPrime({ isIdVerified });
        default:
          toastError('We were unable to open this offerwall. Please try again later.');
          return null;
      }
    },
    [
      placement,
      userId,
      handleClickCustom,
      email,
      username,
      preferences,
      appsflyerId,
      data?.location,
      isNativeQuests,
      isIdVerified,
    ]
  );

  return { handleClick };
};
