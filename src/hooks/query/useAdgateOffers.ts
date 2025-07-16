import { useQuery } from 'react-query';
import { Platform } from 'react-native';
import { useSelector } from 'react-redux';

// Services
import { getAdgateUserOffers, getAdgateUserHistory } from '../../services/api';
import { newRelicLog, NewRelicLogLevel } from '../../services/new-relic';

// Selectors
import { selectAppsflyerProps } from '../../selectors/appSetting';
import { selectUserAgent } from '../../selectors/app';

// Constants
import { ADGATE_USER_OFFERS } from '../../constants/queries';
import { NO_USER_AGENT } from '../../constants/app';

// Types
import type { AdgateOffer, AdgateHistoryOffer } from '../../types/earn/adgate';

export const useAdgateOffers = (
  continuePlaying?: boolean
): {
  data: { offers: { offers: AdgateOffer[] } } | { offers: { history: AdgateHistoryOffer[] } } | undefined;
  isFetching: boolean;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
} => {
  const userAgent = useSelector(selectUserAgent);
  const appsflyerProps = useSelector(selectAppsflyerProps);
  const baseParams = {
    s4: appsflyerProps?.af_latest_media_source || '',
    s5: appsflyerProps?.af_latest_campaign || '',
  };

  const fetchUserOffers = async () => {
    try {
      const response = await getAdgateUserOffers({
        ...baseParams,
        user_agent: userAgent,
        platform: Platform.OS,
      });
      if (!response?.data) throw new Error('Invalid response');
      if (response.data.success) return { offers: response.data.data };
      throw new Error(response.data.message || 'Unknown error occurred');
    } catch (error) {
      newRelicLog({
        message: 'Error on fetching adgate offers',
        eventName: 'app_adgate_offers_error',
        level: NewRelicLogLevel.Error,
        error,
      });
    }
  };

  const fetchUserHistory = async () => {
    try {
      const response = await getAdgateUserHistory({ continue_playing: continuePlaying });
      if (!response?.data) throw new Error('Invalid response');
      if (response.data.success) return { offers: response.data.data };
      throw new Error(response.data.message || 'Unknown error occurred');
    } catch (error) {
      newRelicLog({
        message: 'Error on fetching adgate user history',
        eventName: 'app_adgate_user_history_error',
        level: NewRelicLogLevel.Error,
        error,
      });
      throw error;
    }
  };

  const { data, isFetching, isLoading, isError, refetch } = useQuery<
    { offers: { offers: AdgateOffer[] } } | { offers: { history: AdgateHistoryOffer[] } }
  >({
    queryKey: [ADGATE_USER_OFFERS, continuePlaying],
    queryFn: continuePlaying === undefined ? fetchUserOffers : fetchUserHistory,
    retry: false,
    staleTime: 60 * 1000,
    cacheTime: 60 * 1000,
    enabled: !!userAgent && userAgent !== NO_USER_AGENT,
  });

  const customRefetch = () => {
    refetch();
  };

  return {
    data,
    isFetching,
    isLoading,
    refetch: customRefetch,
    isError,
  };
};
