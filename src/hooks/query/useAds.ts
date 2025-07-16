import { useSelector } from 'react-redux';
import { useQuery } from 'react-query';
import { useCallback, useEffect, useState } from 'react';
import { AxiosError } from 'axios';

// Constants
import { MAGNETO_AD_CONFIG, GET_FINGERPRINT_DATA, ADS_WITH_PROMOS } from '../../constants/queries';
import { EventProviders } from '../../constants/analytics';
import { EARN_ADS_CACHE_KEY } from '../../constants/cache';
import { NO_USER_AGENT } from '../../constants/app';
import { DEFAULT_ERROR_MESSAGE } from '../../constants/referral-code';
import { EarnConfigCategoryEnum } from '../../constants/earn';

// Services
import { getAdConfig, getIpAddress } from '../../services/api';
import CacheService from '../../services/cache';

// Utils
import { zebe } from '../../utils/zebe';
import { withErrorLogging } from '../../utils/crash-handlers';
import { getDeviceLanguage } from '../../utils/get-device-language';
import { getAdId, getSuccessAdsConfig, setSuccessAdsConfig } from '../../utils/analytics';
import { queryClient } from '../../utils/react-query';
import { toastError } from '../../utils/toast';

// Selectors
import { useFingerprint } from '../useFingerprint';
import { useAppsFlyerId } from '../use-appsflyer-id';
import { selectAccountUserId } from '../../selectors/account';
import { selectUserAgent } from '../../selectors/app';
import { selectFingerpringData } from '../../selectors/fingerprint';

// Hooks
import { useAppDispatch } from '../redux';
import { usePromos } from './usePromos';

// Analytics
import { trackAppEarnActive } from '../../analytics/mixpanel/events';

// Actions
import { setRetryingFingerprint, setMustRetryFingerprint } from '../../actions/fingerprint';

// Types
import { AdsConfig } from '../../types/api';

/**
 *
 * TODO - get rid of this and fix underlying issue.
 *
 * Underlying issue is that if fetchAdConfig throws then the query loops indefinitely
 * causing the earn page to keep re-rendering.
 */
let globalError = false;

export const useAds = (): {
  data: AdsConfig;
  isFetching: boolean;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
  invalidateFingerprintAndRefetchAdsConfig: (canRetryFingerprint?: boolean) => Promise<void>;
} => {
  const userAgent = useSelector(selectUserAgent);
  const userId = useSelector(selectAccountUserId);
  const dispatch = useAppDispatch();
  const { data: promos, isError: isErrorPromos, isLoading: isLoadingPromos } = usePromos();
  const { isLoadingFingerprint } = useFingerprint();
  const { error: appsflyerIdError, appsflyerId } = useAppsFlyerId();
  const [error, setError] = useState(globalError);
  const { mustRetryFingerprint, ipAddress } = useSelector(selectFingerpringData);

  const fetchAdConfig = useCallback(async (): Promise<AdsConfig | null> => {
    try {
      setError(false);
      const adId = await getAdId();
      const adsDataOnCache: AdsConfig = await CacheService.getValue(EARN_ADS_CACHE_KEY);
      const shouldRefetch = await CacheService.isOlderThanMinutes(EARN_ADS_CACHE_KEY, 15);

      if (adsDataOnCache && !shouldRefetch) return adsDataOnCache;
      const [error, response] = await zebe(
        getAdConfig({
          user_agent: userAgent === NO_USER_AGENT ? undefined : userAgent,
          language: getDeviceLanguage() ?? undefined,
          ad_id: adId,
        })
      );

      if (response?.data?.data) {
        CacheService.setValue(EARN_ADS_CACHE_KEY, response.data.data);
        const haveTriggeredEvent = await getSuccessAdsConfig();
        if (!haveTriggeredEvent) {
          trackAppEarnActive({
            analyticsTargets: [EventProviders.Firebase, EventProviders.AppsFlyer],
          });
          await setSuccessAdsConfig();
        }
        return response.data.data;
      }
      // axios is null here if we do axios.isAxiosError
      if (error && (error as AxiosError).message?.includes('RETRY_FINGERPRINT_ERROR')) {
        const ipAddress = (error as AxiosError).message?.split('__')?.[1];
        dispatch(setMustRetryFingerprint(true, ipAddress));
      }
      if (error || !response?.data?.data) {
        globalError = true;
        setError(true);
      }
      return null;
    } catch (error) {
      globalError = true;
      setError(true);
      return null;
    }
  }, [userAgent]);

  // appsflyer may error out, that is fine
  const enabled = !!(userId && !isLoadingFingerprint) && (!!appsflyerId || !!appsflyerIdError) && !!userAgent;

  const { data, isFetching, isLoading, refetch } = useQuery({
    queryKey: [MAGNETO_AD_CONFIG],
    queryFn: fetchAdConfig,
    retry: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    enabled,
  });

  useEffect(() => {
    if (data) setError(false);
  }, [data]);

  const mergeAdsAndPromos = useCallback(() => {
    if (!data) return null;
    Object.values(EarnConfigCategoryEnum).forEach((key) => {
      if (data[key] && Array.isArray(data[key])) {
        data[key] = data[key].map((item) => {
          const existingPromo = promos?.find((promo) => promo.offerwall === item.offerwall);
          return existingPromo?.offerwall === item.offerwall ? { ...item, promo_data: existingPromo } : item;
        });
      }
    });
    return data;
  }, [data, promos]);

  const { data: adsWithPromos } = useQuery({
    queryKey: [ADS_WITH_PROMOS, data, promos],
    enabled: !!data && (!!promos || isErrorPromos),
    queryFn: mergeAdsAndPromos,
  });

  const invalidateFingerprintAndRefetchAdsConfig = useCallback(
    withErrorLogging(async (canRetryFingerprint?: boolean) => {
      // must retry fingerprint and can retry then we first check if their IP address changed
      if (canRetryFingerprint && mustRetryFingerprint) {
        dispatch(setRetryingFingerprint(true));
        const [error, response] = await zebe(getIpAddress());
        if (error) return toastError(DEFAULT_ERROR_MESSAGE);

        if (response && response.data?.data && response.data.data.ip && response.data.data.ip === ipAddress) {
          dispatch(setRetryingFingerprint(false));
          return toastError('Not available on your current connection. Please switch connections and try again.');
        }
        /**
         * invalidate query so we hit fingerprint again
         *
         * adsconfig is fetched again once fingerprint has finished running.
         * @see useFingerprint() -> storeFingerprintData()
         */
        queryClient.invalidateQueries([GET_FINGERPRINT_DATA]);
      }
      // must retry but reached 24h limit, show toast
      else if (!canRetryFingerprint && mustRetryFingerprint) {
        return toastError(
          'You are only allowed to perform this action 3 times every 24 hours. Please try again in 24 hours.'
        );
      } else {
        await CacheService.invalidateCache(EARN_ADS_CACHE_KEY);
        refetch?.();
      }
    }, 'onRetryFullPage'),
    [refetch, mustRetryFingerprint]
  );

  return {
    // this is to prevent showing the wrong card image momentarily in case promos load after adsconfig
    data: !promos || isErrorPromos ? (data as AdsConfig) : adsWithPromos,
    isFetching,
    isLoading: isLoading || isLoadingPromos,
    isError: error,
    refetch: withErrorLogging(refetch),
    invalidateFingerprintAndRefetchAdsConfig,
  };
};
