import { TapSdkAdapter } from 'react-native-tapresearch';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking, Platform } from 'react-native';
import MD5 from 'crypto-js/md5';

// Constants
import { earnTransactionsEventConditions, HIDDEN_ONBOARDING_QUEST_KEY, EARN_COUNTERPARTY_IDS } from '../constants/earn';
import { BITLABS_ROUTE, PASS_KYC_ROUTE, WEB_VIEW_ROUTE } from '../constants/routes';
import { CREDIT } from '../constants/transactions';
import { EARN_TRANSACTION_CACHE_KEY } from '../constants/cache';
import { TAP_RESEARCH_PLACEMENT } from '../constants/tapresearch';
import { REVU_OFFERS_URL } from '../constants/revu';
import { CONFIG_ENV } from '../config/env';
import { version } from '../../package.json';

// Utils
import { navigate } from '../router/navigation-service';
import { toastError } from './toast';
import { getVisitorData } from './get-visitor-data';

// Types
import { OfferwallType } from '../types/earn/common';
import { TrackOfferwallEarnCard } from '../types/analytics';
import { TransactionType } from '../types/wallet/transaction';

// Services
import CacheService from '../services/cache';

// Analytics
import { trackEarnTransaction } from '../analytics/mixpanel/events';

export const ONBOARDING_SDK_QUEST_DAY_STATUSES = {
  PENDING: 'PENDING',
  PASSED: 'PASSED',
  FAILED: 'FAILED',
};

export const onTapSurveyButtonPressed = () => TapSdkAdapter.showContentForPlacement(TAP_RESEARCH_PLACEMENT);

export const calculateEarningsAndBonus = (numberOfGames: number, bonusPercentage: number) => {
  const earningsPerGame = 1000;
  let gamesString = '';
  let totalEarnings = 0;

  // Construct the games string and calculate total earnings
  for (let i = 1; i <= numberOfGames; i++) {
    totalEarnings += earningsPerGame;
    gamesString += `${earningsPerGame} (Game ${i})`;
    if (i < numberOfGames) {
      gamesString += ' + ';
    }
  }

  const bonus = totalEarnings * bonusPercentage;
  const bonusPercentageDisplay = bonusPercentage * 100; // Convert to percentage format for display

  // Construct the final string
  const resultString =
    `${gamesString} = ${totalEarnings} sats in total earnings\n` +
    `${totalEarnings} sats x ${bonusPercentageDisplay}% bonus = ${bonus} sats bonus`;

  return resultString;
};

const getHiddenQuests = async (): Promise<string | null> => {
  return JSON.parse((await AsyncStorage.getItem(HIDDEN_ONBOARDING_QUEST_KEY)) ?? null) ?? {};
};

export const setHideOnboardinQuest = async (userId: string) => {
  const data = (await getHiddenQuests()) ?? {};
  if (!data[userId]) data[userId] = true;
  return await AsyncStorage.setItem(HIDDEN_ONBOARDING_QUEST_KEY, JSON.stringify(data));
};

export const getHideOnboardinQuest = async (userId: string): Promise<string | null> => {
  const data = JSON.parse((await AsyncStorage.getItem(HIDDEN_ONBOARDING_QUEST_KEY)) ?? null) ?? {};
  return data[userId];
};

export const convertBetweenTypeAndAnalyticsProvider = (type: OfferwallType) => {
  switch (type) {
    case OfferwallType.adgate:
      return TrackOfferwallEarnCard.ADGATE;
    case OfferwallType.bitlabs:
      return TrackOfferwallEarnCard.BITLABS;
    case OfferwallType.fwb:
      return TrackOfferwallEarnCard.FWB;
    case OfferwallType.poll:
      return TrackOfferwallEarnCard.POLL;
    case OfferwallType.bitlabs_magic_receipts:
      return TrackOfferwallEarnCard.RECEIPTS;
    case OfferwallType.tap:
      return TrackOfferwallEarnCard.TAP;
    case OfferwallType.video:
      return TrackOfferwallEarnCard.VIDEO;
    case OfferwallType.adjoe:
      return TrackOfferwallEarnCard.ADJOE;

    default:
      return null;
  }
};

export const navigateBitlabs = async ({
  magicReceipts,
  isIdVerified,
}: {
  magicReceipts: boolean;
  isIdVerified?: boolean;
}): Promise<void> => {
  // users gotta verify id for surveys only
  if (!isIdVerified && !magicReceipts) return navigate(PASS_KYC_ROUTE, { navigationOrigin: OfferwallType.bitlabs });
  navigate(BITLABS_ROUTE, { magicReceipts });
};

export const navigateTapResearch = async ({
  placement,
  isIdVerified,
}: {
  placement: boolean;
  isIdVerified: boolean;
}) => {
  if (!isIdVerified) {
    return navigate(PASS_KYC_ROUTE, { navigationOrigin: OfferwallType.tap });
  }
  if (!placement) return toastError('No surveys available');
  if (placement) onTapSurveyButtonPressed();
};

export const navigateAdgem = async ({ userId, placement = 'Quests' }: { userId: string; placement?: string }) => {
  const { visitorId } = await getVisitorData();
  const baseParams = {
    playerid: userId,
    appid: CONFIG_ENV.ADGEM_APP_ID,
    app_version: version,
    platform: Platform.OS,
    c1: visitorId,
  };

  const params = new URLSearchParams({ ...baseParams, placement }).toString();

  try {
    await Linking.openURL(`${CONFIG_ENV.ADGEM_URL}${params}`);
  } catch (err) {
    toastError('Failed to launch Adgem Rewards');
  }
};

export const navigateCpxResearch = async (params: {
  userId: string;
  email: string;
  username: string;
  isIdVerified: boolean;
}) => {
  if (!params.isIdVerified) {
    return navigate(PASS_KYC_ROUTE, { navigationOrigin: OfferwallType.cpx });
  }
  const computeHash = (): string => {
    return MD5(`${userId}-${CONFIG_ENV.CPX_APP_HASH}`).toString();
  };
  const { email, username, userId } = params;
  const urlParams: Record<string, any> = {
    ext_user_id: userId,
    app_id: CONFIG_ENV.CPX_APP_ID,
    secure_hash: computeHash(),
    email,
    username,
  };

  return navigate(WEB_VIEW_ROUTE, {
    uri: `https://offers.cpx-research.com/index.php?${new URLSearchParams(urlParams).toString()}`,
  });
};

/**
 * Processes a list of transactions to trigger appropriate analytics
 * events based on the transaction amount.
 * The function performs the following steps:
 * 1. Filters transactions to include only those that:
 *    - Have a peerPaymentCounterpartyId listed in EARN_COUNTERPARTY_IDS.
 *    - Are within the last 7 days.
 *    - Have a type of TRANSACTION_FLOW_CREDIT.
 *    - Are not already present in the cache.
 * 2. Triggers a Firebase analytics event based on the amount of sats in each transaction.
 * 3. Updates the cache with the new transactions, storing the transaction ID and timestamp.
 *
 * @param transactions - list of transactions to be processed.
 * @returns void
 */
export const handleEarnTransactionEvents = async (transactions: TransactionType[]): Promise<void> => {
  const now = new Date().getTime();
  const SEVEN_DAYS_IN_MS = 7 * 24 * 60 * 60 * 1000;

  let cachedTransactions: { timestamp: number; id: string }[] =
    (await CacheService.getValue(EARN_TRANSACTION_CACHE_KEY)) || [];
  cachedTransactions = cachedTransactions.filter(({ timestamp }) => now - timestamp < SEVEN_DAYS_IN_MS);

  const newTransactions = transactions.filter((transaction) => {
    const { peerPaymentCounterpartyId, createdAt, flow, id } = transaction;
    const transactionDate = new Date(createdAt).getTime();
    const isNewTransaction = !cachedTransactions.some(({ id: transactionId }) => transactionId === id);

    return (
      EARN_COUNTERPARTY_IDS.includes(peerPaymentCounterpartyId) &&
      now - transactionDate <= SEVEN_DAYS_IN_MS &&
      flow === CREDIT &&
      isNewTransaction
    );
  });

  const eventPromises = newTransactions.map(async (transaction) => {
    const { id, amount } = transaction;
    const satsAmount = parseInt(amount, 10) / 1000;

    await trackEarnTransaction(satsAmount, earnTransactionsEventConditions);

    cachedTransactions.push({ id, timestamp: now });
  });

  await Promise.all(eventPromises);
  await CacheService.setValue(EARN_TRANSACTION_CACHE_KEY, cachedTransactions);
};

export const launchRevu = async (userId: string): Promise<void> => {
  const { visitorId } = await getVisitorData();
  try {
    await Linking.openURL(REVU_OFFERS_URL(userId, visitorId));
  } catch (err) {
    toastError('Failed to launch offers');
  }
};
