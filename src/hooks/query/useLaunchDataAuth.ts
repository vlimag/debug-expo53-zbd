import { useSelector } from 'react-redux';
import { useQuery } from 'react-query';
import { useCallback } from 'react';

// Services
import CacheService from '../../services/cache';
import { newRelicLog, NewRelicLogLevel } from '../../services/new-relic';
import { getAuthLaunchData, hideCustomOffer } from '../../services/api';

// Selectors
import { selectAccountUserId } from '../../selectors/account';

// Analytics
import { trackNetRevenueHelper, trackRevenueConversionProxy } from '../../analytics/events/revenue-conversion';

// Constants
import { LAUNCH_DATA_AUTH_CACHE_KEY } from '../../constants/cache';
import { MAGNETO_LAUNCH_AUTH_DATA } from '../../constants/queries';

// Utils
import { zebe } from '../../utils/zebe';
import { queryClient } from '../../utils/react-query';

// Hooks
import { useAds } from './useAds';

// Types
import { CustomOfferStatuses, UseLaunchDataReturnType } from '../../types/launch-data';

export const useLaunchDataAuth = (): UseLaunchDataReturnType => {
  const userId = useSelector(selectAccountUserId);
  const { data: adsConfig } = useAds();

  // We should await adsconfig to be loaded
  // as wallet section data is dependent on adsconfig routine
  // TODO: attach adsConfig into launchData request
  const fetchLaunchData = async () => {
    CacheService.setUserId(userId);
    try {
      const cachedData = await CacheService.getValue(LAUNCH_DATA_AUTH_CACHE_KEY);
      const shouldRefetch = await CacheService.isOlderThanMinutes(LAUNCH_DATA_AUTH_CACHE_KEY, 20);
      if (!shouldRefetch && cachedData) return cachedData;
      const [error, result] = await zebe(getAuthLaunchData());

      if (error) {
        newRelicLog({
          message: 'Failed to launch data',
          eventName: 'app_launch_data_auth_error',
          level: NewRelicLogLevel.Error,
          error,
        });
        return;
      }

      if (result?.data?.success) {
        const resultData = result.data.data;
        CacheService.setValue(LAUNCH_DATA_AUTH_CACHE_KEY, resultData);
        const { data: netRevenueProxy } = resultData?.netRevenueProxy || {};
        if (netRevenueProxy?.conversion_value) {
          trackRevenueConversionProxy({ data: netRevenueProxy });
          trackNetRevenueHelper({
            value: netRevenueProxy.conversion_value,
          });
        }
        return resultData;
      }
    } catch (error) {
      console.error('Failed to get launch data:', error);
    }
  };

  const updateCustomOffer = useCallback(async ({ id }: { id: string }) => {
    const [err, res] = await zebe(hideCustomOffer({ custom_offer_id: id, status: CustomOfferStatuses.Hide }));
    if (err) console.error('Failed to hide custom offer:', err);
    if (res) {
      await CacheService.invalidateCache(LAUNCH_DATA_AUTH_CACHE_KEY);
      queryClient.invalidateQueries(MAGNETO_LAUNCH_AUTH_DATA);
    }
  }, []);

  const { data, isFetching, isLoading, error } = useQuery({
    queryKey: [MAGNETO_LAUNCH_AUTH_DATA],
    queryFn: fetchLaunchData,
    retry: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    enabled: !!(userId && adsConfig),
  });

  return {
    adgateData: (data as { adgateData?: any })?.adgateData,
    customOffers: (data as { customOffers?: any })?.customOffers,
    btcChartData: (data as { btcChartData?: any })?.btcChartData,
    isFetching,
    isLoading,
    isError: error,
    updateCustomOffer,
  };
};
