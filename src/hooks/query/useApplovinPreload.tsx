import { useQuery } from 'react-query';
import { preloadNativeUIComponentAdView, destroyNativeUIComponentAdView, AdFormat } from 'react-native-applovin-max';
import { useCallback, useEffect, useState } from 'react';

// Constants
import { APPLOVIN_PRELOADED_ADS } from '../../constants/queries';
import { CONFIG_ENV } from '../../config/env';
import { UNLEASH_APPLOVIN_INTER_MRED } from '../../constants/unleash';

// Services
import { isToggleEnabledSmart } from '../../services/unleash';

export const useApplovinPreload = ({
  adUnitId = CONFIG_ENV.MREC_AD_UNIT_ID,
  adFormat = AdFormat.MREC,
  enabled = true,
}: { adUnitId?: string; adFormat?: AdFormat; enabled?: boolean } = {}) => {
  const [isEnabled, setIsEnabled] = useState(enabled);
  const handleIsEnabled = useCallback(async () => {
    const isApplovinBannersEnabled = (await isToggleEnabledSmart(UNLEASH_APPLOVIN_INTER_MRED)) as boolean;
    setIsEnabled(isApplovinBannersEnabled);
  }, []);

  useEffect(() => {
    handleIsEnabled();
  }, []);

  const query = useQuery({
    queryKey: [APPLOVIN_PRELOADED_ADS, adUnitId, adFormat],
    queryFn: async () => await preloadNativeUIComponentAdView(adUnitId, adFormat),
    enabled: isEnabled,
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
    retry: 2,
    refetchOnMount: false,
  });

  const destroyAd = useCallback(
    async (adUnitId: string = CONFIG_ENV.MREC_AD_UNIT_ID) => await destroyNativeUIComponentAdView(Number(adUnitId)),
    []
  );

  return {
    ...query,
    destroyAd,
  };
};
