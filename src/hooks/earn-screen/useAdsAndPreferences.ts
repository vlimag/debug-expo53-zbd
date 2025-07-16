import { useState, useEffect, useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import { debounce } from 'lodash';

// Hooks
import { useAds } from '../query/useAds';
import { usePreferences } from '../query/usePreferences';
import { useRefreshDataOnFocus } from '../useRefreshDataOnFocus';
import { useLaunchDataAuth } from '../query/useLaunchDataAuth';
import { useFingerprint } from '../useFingerprint';
import { useNetworkRetry } from '../useNetworkRetry';

// Utils
import { getCountryIp } from '../../utils/location';

// Selectors
import { selectGames } from '../../selectors/games';

// Constants
import { EarnTab, TIMER_DISPLAY_RETRY_CTA } from '../../constants/earn';

// TODO - create enum for games | earn
export const useAdsAndPreferences = (tab?: EarnTab) => {
  const { isDummyFingerprint } = useFingerprint();
  const { preferences, updateUserPreferences } = usePreferences();
  const {
    data: adsConfig,
    refetch: refetchAdsConfig,
    isLoading: isAdsLoading,
    isError: adsError,
    isFetching: isAdsFetching,
    invalidateFingerprintAndRefetchAdsConfig,
  } = useAds();
  useRefreshDataOnFocus();
  const { blogLoading, featuredLoading, featuredEarnLoading, blogError, featuredError, featuredEarnError } =
    useSelector(selectGames);
  const [loadingAnimationCompleted, setLoadingAnimationCompleted] = useState(false);
  const [showingFullPageRetryCta, setShowingFullPageRetryCta] = useState(false);
  const [earnLoaded, setEarnLoaded] = useState(false);

  const { isLoading: isLoadingEarnPromos, isError: isErrorEarnPromos } = useLaunchDataAuth();

  const { isLoading: isLoadingNetworkRetry, isRefetching: isRefetchingNetworkRetry } = useNetworkRetry();

  const debouncedHandleDefaultCountry = useCallback(
    debounce(async () => {
      if (preferences && !preferences.country) {
        const res = await getCountryIp();
        updateUserPreferences({
          country: res?.data?.country_code,
        });
      }
    }, 500),
    [preferences]
  );

  useEffect(() => {
    setEarnLoaded(false);
    setShowingFullPageRetryCta(false);
  }, [isLoadingNetworkRetry, isRefetchingNetworkRetry]);

  useEffect(() => {
    debouncedHandleDefaultCountry();
  }, [preferences, debouncedHandleDefaultCountry]);

  const earnLoading = !loadingAnimationCompleted || isAdsLoading || isAdsFetching;

  const checkIfItsStillLoadingAllData = useCallback(() => {
    if (
      !showingFullPageRetryCta &&
      isAdsLoading &&
      (tab === EarnTab.GAMES ? blogLoading : true) &&
      (tab === EarnTab.EARN ? featuredEarnLoading : featuredLoading)
    ) {
      setShowingFullPageRetryCta(true);
    }
  }, [showingFullPageRetryCta, isAdsLoading, blogLoading, featuredEarnLoading]);

  const checkIfItsStillLoadingAllDataRef = useRef(checkIfItsStillLoadingAllData);

  useEffect(() => {
    checkIfItsStillLoadingAllDataRef.current = checkIfItsStillLoadingAllData;
  }, [checkIfItsStillLoadingAllData]);

  // show full page CTA after 15 seconds when all requests are pending (earn, blog, games)
  useEffect(() => {
    const timeout = setTimeout(() => {
      checkIfItsStillLoadingAllDataRef.current();
    }, TIMER_DISPLAY_RETRY_CTA);
    return () => clearTimeout(timeout);
  }, []);

  // show full page CTA as soon as all requests fail (earn, blog, games)
  useEffect(() => {
    if (
      !showingFullPageRetryCta &&
      !earnLoaded &&
      !adsConfig &&
      !earnLoading &&
      (tab === EarnTab.GAMES ? blogError : true) &&
      (tab === EarnTab.EARN ? featuredEarnError : featuredError)
    ) {
      setShowingFullPageRetryCta(true);
    }
  }, [showingFullPageRetryCta, earnLoaded, adsConfig, earnLoading, blogError, featuredEarnError, featuredError, tab]);

  return {
    preferences,
    adsConfig,
    earnLoading,
    adsError,
    earnLoaded,
    setEarnLoaded,
    refetchAdsConfig,
    invalidateFingerprintAndRefetchAdsConfig,
    showingFullPageRetryCta,
    setLoadingAnimationCompleted,
    loadingAnimationCompleted,
    isDummyFingerprint,
    isLoadingEarnPromos,
    isErrorEarnPromos,
    isAdsLoading,
  };
};
