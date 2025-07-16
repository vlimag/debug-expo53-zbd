import { useQuery } from 'react-query';
import { useSelector } from 'react-redux';

// Services
import { getPromos } from '../../services/api';
import CacheService from '../../services/cache';

// Constants
import { EARN_PROMOS_QUERY } from '../../constants/queries';
import { PROMOS_CACHE_KEY } from '../../constants/cache';

// Selectors
import { selectAccountUserId } from '../../selectors/account';

// Types
import { EarnPromosResponseType } from '../../types/api';

export const usePromos = () => {
  const userId = useSelector(selectAccountUserId);

  const fetchPromosHandler = async (): Promise<EarnPromosResponseType['data']> => {
    const shouldRefetch = await CacheService.isOlderThanHours(PROMOS_CACHE_KEY, 1);
    const cachedValue = await CacheService.getValue<EarnPromosResponseType['data']>(PROMOS_CACHE_KEY);
    if (!shouldRefetch && cachedValue) {
      return cachedValue;
    }
    const response = await getPromos();
    if (response?.data?.success) {
      CacheService.setValue(PROMOS_CACHE_KEY, response.data.data);
      return response.data.data;
    }
  };

  return useQuery({
    queryKey: [EARN_PROMOS_QUERY],
    queryFn: fetchPromosHandler,
    enabled: Boolean(userId),
  });
};
