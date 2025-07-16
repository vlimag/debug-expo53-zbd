import { useQuery } from 'react-query';

// Services
import CacheService from '../../../services/cache';
import { getZbdOffersContestSatsMultiplier } from '../../../services/api';
import { newRelicLog, NewRelicLogLevel } from '../../../services/new-relic';

// Utils
import { zebe } from '../../../utils/zebe';

// Constants
import { ZBD_OFFERS_CONTEST_SATS_MULTIPLIER_CACHE_KEY } from '../../../constants/cache';
import { GET_CONTEST_SATS_MULTIPLIER } from '../../../constants/queries';
import { FeaturesEnum } from '../../../constants/analytics';

// Types
import { MagnetoZbdContestSatsMultiplierType } from '../../../types/earn/zbd-offers';

export const useContestSatsMultiplier = ({ enabled }: { enabled: boolean }) => {
  const fetchContestSatsMultiplier = async () => {
    const cachedData = await CacheService.getValue(ZBD_OFFERS_CONTEST_SATS_MULTIPLIER_CACHE_KEY);
    const shouldRefetch = await CacheService.isOlderThanDays(ZBD_OFFERS_CONTEST_SATS_MULTIPLIER_CACHE_KEY, 1);
    if (!shouldRefetch && cachedData) return cachedData as MagnetoZbdContestSatsMultiplierType['data'];

    const [error, result] = await zebe(getZbdOffersContestSatsMultiplier());
    if (error) {
      // Tracking in NR
      newRelicLog({
        message: 'Error fetching contest sats multiplier',
        eventName: 'app_contest_sats_multiplier_error',
        level: NewRelicLogLevel.Error,
        error,
        errorMessage: JSON.stringify(error),
        feature: FeaturesEnum.ZbdOffers,
        action: 'fetchContestSatsMultiplier',
      });
      throw error;
    }

    if (result?.data?.success) {
      CacheService.setValue(ZBD_OFFERS_CONTEST_SATS_MULTIPLIER_CACHE_KEY, result.data.data);
      return result.data.data;
    }

    return null;
  };

  return useQuery({
    queryKey: [GET_CONTEST_SATS_MULTIPLIER],
    refetchOnMount: false,
    queryFn: fetchContestSatsMultiplier,
    enabled,
  });
};
