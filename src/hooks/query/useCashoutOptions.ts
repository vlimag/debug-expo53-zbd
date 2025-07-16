import { useQuery } from 'react-query';
import { Platform } from 'react-native';
import type { AxiosResponse } from 'axios';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

// Selectors
import { selectWalletStateConfig } from '../../selectors/wallet';

// Services
import CacheService from '../../services/cache';
import { getCashoutOptions } from '../../services/api';

// Utils
import { toastError } from '../../utils/toast';
import { usePreferences } from './usePreferences';

// Constants
import { MAGNETO_CASHOUT_CONFIG } from '../../constants/queries';
import { isProd } from '../../config/env';
import { GENERIC_TOAST_ERROR_MESSAGE } from '../../constants/messages';

// Types
import type { CashOutOptionsResponse } from '../../types/services/responses';
import { CASHOUT_OPTIONS_CACHE_KEY } from '../../constants/cache';
import { RESTRICTED_FEATURES } from '../../constants/compliance';
import { BaseMagnetoResponse } from '../../types/api';

export const useCashoutOptions = () => {
  const { preferences, isLoading: isPrefLoading, isUpdating } = usePreferences();
  const [country, setCountry] = useState('');
  const complianceConfig = useSelector(selectWalletStateConfig);

  useEffect(() => {
    if (preferences?.country || (!isPrefLoading && !isUpdating)) setCountry(preferences?.country || 'US');
  }, [isPrefLoading, isUpdating, preferences]);

  const placeholderData = {
    data: [],
    isFetching: false,
    isLoading: false,
    refetch: () => {},
  };

  const fetchCashOutConfig = async () => {
    if (Array.isArray(complianceConfig[RESTRICTED_FEATURES.CASHOUT_RESTRICTIONS])) {
      return complianceConfig[RESTRICTED_FEATURES.CASHOUT_RESTRICTIONS];
    }

    const shouldRefetch = await CacheService.isOlderThanDays(CASHOUT_OPTIONS_CACHE_KEY, 7);
    const cachedValue = await CacheService.getValue(CASHOUT_OPTIONS_CACHE_KEY, { country });
    if (!shouldRefetch && cachedValue) return cachedValue;
    const response: AxiosResponse<BaseMagnetoResponse<CashOutOptionsResponse[]>> | {} = isProd
      ? await getCashoutOptions({
          country: preferences?.country || 'US',
          platform: Platform.OS,
        })
      : {};
    if ('data' in response && response.data?.data) {
      CacheService.setValue(CASHOUT_OPTIONS_CACHE_KEY, response.data.data, { country });
      return response.data.data;
    }
  };

  const { data, isFetching, isLoading, isError, refetch } = useQuery({
    queryKey: [MAGNETO_CASHOUT_CONFIG, country],
    queryFn: fetchCashOutConfig,
    enabled: !!country,
    placeholderData,
    onError: () => toastError(GENERIC_TOAST_ERROR_MESSAGE),
    retry: false,
  });
  return !isError
    ? {
        data,
        isFetching,
        isLoading,
        refetch,
      }
    : placeholderData;
};
