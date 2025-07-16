import { useQuery } from 'react-query';

// Constants
import { FeaturesEnum } from '../../../constants/analytics';
import { GET_HOT_OFFERS } from '../../../constants/queries';

// Types
import { ZbdOfferType } from '../../../types/earn/zbd-offers';

// Utils
import { newRelicLog, NewRelicLogLevel } from '../../../services/new-relic';
import { getHotZbdOffers } from '../../../services/api';

// Utils
import { zebe } from '../../../utils/zebe';

export const fetchHotOffers = async () => {
  const [error, result] = await zebe(getHotZbdOffers());
  if (error) {
    // Tracking in NR
    newRelicLog({
      message: 'Error fetching hot offers',
      eventName: 'app_hot_offers_error',
      level: NewRelicLogLevel.Error,
      error,
      errorMessage: JSON.stringify(error),
      feature: FeaturesEnum.ZbdOffers,
      action: 'fetchHotOffers',
    });
    throw new Error(error.message || `An error occurred while fetching hot offers - ${String(error)}`);
  }
  return result;
};

export const useHotOffers = () => {
  const { data: hotOffersData, isLoading: offersIsLoading } = useQuery({
    queryKey: [GET_HOT_OFFERS],
    queryFn: async () => await fetchHotOffers(),
    refetchOnMount: false,
  });

  const hotOffers =
    (hotOffersData?.data?.data?.offers || [])?.slice(0, 2)?.map((offer: ZbdOfferType) => ({
      ...offer,
      sessionId: hotOffersData?.data?.data?.sessionId,
    })) ?? [];

  return {
    isLoadingOffers: offersIsLoading,
    hotOffers,
  };
};
