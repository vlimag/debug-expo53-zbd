import { ReactNode, useState, useEffect, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { RewardedAd } from 'react-native-applovin-max';

// Actions
import { fetchApplovinZapAllowance, applovinIncrementPayoutCount } from '../../../actions/applovin';
import { fetchWallet } from '../../../actions/fetch-wallet';
import { showOfferwall } from '../../../actions/mixpanel-specifics';

// Selectors
import {
  selectApplovinRewardsButtonEnabled,
  selectApplovinAllowanceIsFetching,
  selectApplovinPayoutAmount,
} from '../../../selectors/applovin';
import { selectAccountUsername } from '../../../selectors/account';

// Constants
import { CONFIG_ENV } from '../../../config/env';
import { APPLOVIN_PLACEMENTS, APPLOVIN_PAYOUT_TYPES, AdLoadState } from '../../../constants/applovin';

// Utils
import { toastSuccess, toastError } from '../../../utils/toast';
import { objectToBase64 } from '../../../utils/objects';
import { TrackOfferwallEarnCard } from '../../../types/analytics';

// Hooks
import { useAppDispatch } from '../../../hooks/redux';

type Props = {
  children?: ReactNode;
  onPressCallback?: () => void;
  inEarnCard?: boolean;
};

export const useApplovin = ({ onPressCallback, inEarnCard }: Props) => {
  const dispatch = useAppDispatch();
  const applovinRewardButtonEnabled = useSelector(selectApplovinRewardsButtonEnabled);
  const applovinAllowanceIsFetching = useSelector(selectApplovinAllowanceIsFetching);
  const applovinPayoutAmount = useSelector(selectApplovinPayoutAmount);
  const [loading, setLoading] = useState(false);
  const [rewardedAdLoadState, setRewardedAdLoadState] = useState(AdLoadState.notLoaded);
  const username = useSelector(selectAccountUsername);
  const customData = useRef<{
    userGamertag?: string;
    type: string;
  }>({
    type: APPLOVIN_PAYOUT_TYPES.GAMERTAG_PAYOUT,
  });
  const payoutAmount = useRef(0);
  const [loadingAd, setLoadingAd] = useState(false);

  useEffect(() => {
    if (applovinPayoutAmount !== payoutAmount.current) payoutAmount.current = applovinPayoutAmount;
  }, [applovinPayoutAmount]);

  const onPressHandler = useCallback(async () => {
    if (applovinAllowanceIsFetching || loading) return;
    if (!applovinRewardButtonEnabled) {
      toastError('Rewarded Video daily limit reached. Please try again tomorrow.');
      return;
    }
    if (inEarnCard) {
      dispatch(
        showOfferwall({
          earnCard: TrackOfferwallEarnCard.VIDEO,
        })
      );
    }

    try {
      setLoadingAd(true);
      const isRewardedReady = await RewardedAd.isAdReady(CONFIG_ENV.REWARDED_AD_UNIT_ID);

      if (isRewardedReady && username) {
        customData.current = { ...customData.current, userGamertag: username };
        RewardedAd.showAd(
          CONFIG_ENV.REWARDED_AD_UNIT_ID,
          APPLOVIN_PLACEMENTS.DAILY_POLL,
          objectToBase64(customData.current)
        );
      } else {
        setRewardedAdLoadState(AdLoadState.loading);
        RewardedAd.loadAd(CONFIG_ENV.REWARDED_AD_UNIT_ID);
      }
      // so the loading doesn't stop just before showing the video
      setTimeout(() => {
        setLoadingAd(false);
      }, 2000);
    } catch (error) {
      setLoadingAd(false);
      console.log(error.toString());
    }
  }, [applovinAllowanceIsFetching, loading, applovinRewardButtonEnabled, username]);

  useEffect(() => {
    if (!applovinRewardButtonEnabled) dispatch(fetchApplovinZapAllowance());
  }, [applovinRewardButtonEnabled]);

  useEffect(() => {
    setupEventListeners();
  }, []);

  const setupEventListeners = () => {
    RewardedAd.addAdLoadedEventListener(() => {
      setRewardedAdLoadState(AdLoadState.loaded);

      if (username) {
        customData.current = { ...customData.current, userGamertag: username };
        RewardedAd.showAd(
          CONFIG_ENV.REWARDED_AD_UNIT_ID,
          APPLOVIN_PLACEMENTS.DAILY_POLL,
          objectToBase64(customData.current)
        );
      }
    });
    RewardedAd.addAdLoadFailedEventListener(() => {
      toastError('Failed to load rewarded ad');
      setRewardedAdLoadState(AdLoadState.notLoaded);
    });
    RewardedAd.addAdFailedToDisplayEventListener(() => {
      toastError('Failed to display rewarded ad');
      setRewardedAdLoadState(AdLoadState.notLoaded);
    });
    RewardedAd.addAdHiddenEventListener(() => {
      setRewardedAdLoadState(AdLoadState.notLoaded);
    });
    RewardedAd.addAdReceivedRewardEventListener(() => {
      toastSuccess(`You earned ${payoutAmount.current} sats!`);
      onPressCallback && onPressCallback();
      setLoading(true);
      setTimeout(() => {
        dispatch(applovinIncrementPayoutCount());
        setLoading(false);
      }, 500);
      setTimeout(() => dispatch(fetchWallet()), 3000);
    });
  };

  return {
    onPressHandler,
    applovinRewardButtonEnabled,
    loadingAd,
    rewardedAdLoadState,
    payoutAmount,
    loading,
    applovinAllowanceIsFetching,
  };
};
