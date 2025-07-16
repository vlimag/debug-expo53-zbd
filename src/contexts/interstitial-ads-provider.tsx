import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { InterstitialAd, AdLoadFailedInfo } from 'react-native-applovin-max';

// Services
import { isToggleEnabledSmart } from '../services/unleash';

import { CONFIG_ENV } from '../config/env';
import { UNLEASH_APPLOVIN_INTER_MRED } from '../constants/unleash';

const MAX_TIMES_PER_FLOW = 3;

type InterstitialAdsContextValue = {
  showInterstitial: (params?: { flow?: string }) => void;
};

const InterstitialAdsContext = createContext<InterstitialAdsContextValue>({
  showInterstitial: () => {},
});

export function InterstitialAdsProvider({ children }: { children: React.ReactNode }) {
  const [displayCounts, setDisplayCounts] = useState<Record<string, number>>({});
  const [isEnabled, setIsEnabled] = useState(false);
  const retryAttempt = useRef(0);

  const loadInterstitial = () => {
    InterstitialAd.loadAd(CONFIG_ENV.INTERSTITIAL_AD_UNIT_ID);
  };

  const handleIsEnabled = useCallback(async () => {
    const isApplovinBannersEnabled = (await isToggleEnabledSmart(UNLEASH_APPLOVIN_INTER_MRED)) as boolean;
    setIsEnabled(isApplovinBannersEnabled);
  }, []);

  useEffect(() => {
    handleIsEnabled();
  }, []);

  useEffect(() => {
    if (isEnabled) {
      InterstitialAd.addAdLoadedEventListener(() => {
        retryAttempt.current = 0;
      });

      InterstitialAd.addAdLoadFailedEventListener((errorInfo: AdLoadFailedInfo) => {
        console.log('Interstitial failed to load', errorInfo);
        retryAttempt.current += 1;
        if (retryAttempt.current > 6) return;

        const retryDelay = retryAttempt.current ** 2;
        setTimeout(loadInterstitial, retryDelay * 1000);
      });

      InterstitialAd.addAdFailedToDisplayEventListener(() => {
        loadInterstitial();
      });

      InterstitialAd.addAdHiddenEventListener(() => {
        loadInterstitial();
      });

      loadInterstitial();
    }
  }, [isEnabled]);

  const canShowAd = ({ flow }: { flow: string }) => {
    const currentCount = displayCounts[flow] || 0;
    return currentCount < MAX_TIMES_PER_FLOW;
  };

  const showInterstitial = (params: { flow: string } = { flow: 'default' }) => {
    const { flow } = params || {};
    if (!isEnabled || !canShowAd({ flow })) return;
    if (InterstitialAd.isAdReady(CONFIG_ENV.INTERSTITIAL_AD_UNIT_ID)) {
      InterstitialAd.showAd(CONFIG_ENV.INTERSTITIAL_AD_UNIT_ID);

      setDisplayCounts((prev) => ({
        ...prev,
        [flow]: (prev[flow] || 0) + 1,
      }));
    } else {
      console.log('Interstitial not ready, reloading...');
      loadInterstitial();
    }
  };

  return <InterstitialAdsContext.Provider value={{ showInterstitial }}>{children}</InterstitialAdsContext.Provider>;
}

export function useInterstitialAds() {
  return useContext(InterstitialAdsContext);
}
