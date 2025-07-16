import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';
import { TapSdkAdapter } from 'react-native-tapresearch';

// Types
import { OfferwallType } from '../../types/earn/common';
import { TrackOfferwallEarnCard } from '../../types/analytics';
import { TransactionType } from '../../types/wallet/transaction';

// Analytics
import { trackEarnTransaction } from '../../analytics/mixpanel/events';

// Services
import { navigate } from '../../router/navigation-service';
import CacheService from '../../services/cache';

// Utils
import { getVisitorData } from '../../utils/get-visitor-data';
import { toastError } from '../../utils/toast';
import {
  onTapSurveyButtonPressed,
  calculateEarningsAndBonus,
  setHideOnboardinQuest,
  getHideOnboardinQuest,
  convertBetweenTypeAndAnalyticsProvider,
  navigateBitlabs,
  navigateTapResearch,
  handleEarnTransactionEvents,
  launchRevu,
} from '../../utils/earn';

// Constants
import { CREDIT } from '../../constants/transactions';
import { HIDDEN_ONBOARDING_QUEST_KEY } from '../../constants/earn';
import { REVU_OFFERS_URL } from '../../constants/revu';

jest.mock('react-native-tapresearch', () => ({
  TapSdkAdapter: {
    showContentForPlacement: jest.fn(),
  },
}));

jest.mock('react-native-tapresearch');
jest.mock('@react-native-async-storage/async-storage');

jest.mock('../../services/cache');
jest.mock('../../services/new-relic');
jest.mock('../../analytics/mixpanel/events');
jest.mock('../../utils/bitlabs-sdk');
jest.mock('../../router/navigation-service');
jest.mock('../../utils/toast');
jest.mock('../../utils/get-visitor-data');

describe('earn utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Onboarding Quests', () => {
    it('should calculate earnings and bonus correctly', () => {
      const result = calculateEarningsAndBonus(3, 0.1);
      expect(result).toBe(
        '1000 (Game 1) + 1000 (Game 2) + 1000 (Game 3) = 3000 sats in total earnings\n3000 sats x 10% bonus = 300 sats bonus'
      );
    });

    it('should set hidden onboarding quest', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);
      await setHideOnboardinQuest('user1');
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(HIDDEN_ONBOARDING_QUEST_KEY, JSON.stringify({ user1: true }));
    });

    it('should get hidden onboarding quest', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify({ user1: true }));
      const result = await getHideOnboardinQuest('user1');
      expect(result).toBe(true);
    });
  });

  describe('General', () => {
    it('should convert offerwall type to analytics provider', () => {
      expect(convertBetweenTypeAndAnalyticsProvider(OfferwallType.adgate)).toBe(TrackOfferwallEarnCard.ADGATE);
      expect(convertBetweenTypeAndAnalyticsProvider(OfferwallType.bitlabs)).toBe(TrackOfferwallEarnCard.BITLABS);
      expect(convertBetweenTypeAndAnalyticsProvider(OfferwallType.fwb)).toBe(TrackOfferwallEarnCard.FWB);
      expect(convertBetweenTypeAndAnalyticsProvider(OfferwallType.poll)).toBe(TrackOfferwallEarnCard.POLL);
      expect(convertBetweenTypeAndAnalyticsProvider(OfferwallType.bitlabs_magic_receipts)).toBe(
        TrackOfferwallEarnCard.RECEIPTS
      );
      expect(convertBetweenTypeAndAnalyticsProvider(OfferwallType.tap)).toBe(TrackOfferwallEarnCard.TAP);
      expect(convertBetweenTypeAndAnalyticsProvider(OfferwallType.video)).toBe(TrackOfferwallEarnCard.VIDEO);
      expect(convertBetweenTypeAndAnalyticsProvider(OfferwallType.adjoe)).toBe(TrackOfferwallEarnCard.ADJOE);
      // @ts-expect-error 2345
      expect(convertBetweenTypeAndAnalyticsProvider('unknown')).toBe(null);
    });
  });

  describe('Bitlabs', () => {
    it('should navigate to bitlabs route if prompted or magic receipts', async () => {
      await navigateBitlabs({ magicReceipts: true, isIdVerified: true });
      expect(navigate).toHaveBeenCalledWith('BITLABS_ROUTE', { magicReceipts: true });
    });
  });

  describe('TapResearch', () => {
    it('should show error if no placement', async () => {
      await navigateTapResearch({ placement: false, isIdVerified: true });
      expect(toastError).toHaveBeenCalledWith('No surveys available');
    });

    it('should call showContentForPlacement if placement is available', async () => {
      await navigateTapResearch({ placement: true, isIdVerified: true });
      expect(TapSdkAdapter.showContentForPlacement).toHaveBeenCalledWith('earn-tab');
    });

    it('should call showContentForPlacement when onTapSurveyButtonPressed is called', () => {
      onTapSurveyButtonPressed();
      expect(TapSdkAdapter.showContentForPlacement).toHaveBeenCalledWith('earn-tab');
    });
  });

  describe('Transaction Events', () => {
    it('should process transactions and trigger analytics events', async () => {
      const transactions = [
        {
          peerPaymentCounterpartyId: '48a80a08-5176-4976-8942-7d9b984c8f97',
          createdAt: new Date().toISOString(),
          flow: CREDIT,
          id: '1',
          amount: '1000',
        },
      ] as TransactionType[];
      (CacheService.getValue as jest.Mock).mockResolvedValueOnce([]);
      await handleEarnTransactionEvents(transactions);
      expect(trackEarnTransaction).toHaveBeenCalledWith(1, expect.anything());
      expect(CacheService.setValue).toHaveBeenCalled();
    });
  });

  describe('Revu', () => {
    it('should open URL with user and visitor ID', async () => {
      (getVisitorData as jest.Mock).mockResolvedValueOnce({ visitorId: 'visitor1' });
      await launchRevu('user1');
      expect(Linking.openURL).toHaveBeenCalledWith(REVU_OFFERS_URL('user1', 'visitor1'));
    });

    it('should show error if URL opening fails', async () => {
      (getVisitorData as jest.Mock).mockResolvedValueOnce({ visitorId: 'visitor1' });
      (Linking.openURL as jest.Mock).mockRejectedValueOnce(new Error('Failed'));
      await launchRevu('user1');
      expect(toastError).toHaveBeenCalledWith('Failed to launch offers');
    });
  });
});
