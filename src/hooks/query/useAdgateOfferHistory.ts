import { useQuery } from 'react-query';

// Services
import { getAdgateOfferHistory } from '../../services/api';
import { newRelicLog, NewRelicLogLevel } from '../../services/new-relic';

// Utils
import { toastError } from '../../utils/toast';

// Constants
import { ADGATE_USER_OFFER_HISTORY } from '../../constants/queries';
import { GENERIC_TOAST_ERROR_MESSAGE } from '../../constants/messages';

// Types
import type { AdgateHistoryOffer } from '../../types/earn/adgate';

const placeholderData = {
  data: [],
  isFetching: false,
  isLoading: false,
  refetch: () => {},
};

export const useAdgateOfferHistory = (
  offerId: number
): {
  data: AdgateHistoryOffer | any[];
  isFetching: boolean;
  isLoading: boolean;
  refetch: () => void;
  isError?: boolean;
} => {
  if (!offerId) return placeholderData;

  const fetchOfferHistory = async () => {
    try {
      const response = await getAdgateOfferHistory({ offer_id: offerId });
      if (response?.data?.success) {
        return response.data.data;
      }
      throw new Error(response?.data?.message || '');
    } catch (err) {
      newRelicLog({
        message: 'Error on fetching adgate offers history',
        eventName: 'app_adgate_offer_history_error',
        level: NewRelicLogLevel.Error,
        error: err,
      });
    }
  };

  const { data, isFetching, isLoading, isError, refetch } = useQuery({
    queryKey: [ADGATE_USER_OFFER_HISTORY, offerId],
    queryFn: fetchOfferHistory,
    onError: () => toastError(GENERIC_TOAST_ERROR_MESSAGE),
    retry: false,
    staleTime: 60 * 1000,
    // refetchOnWindowFocus: 'always', we need this but it's broken
  });

  return isError || !data
    ? placeholderData
    : {
        data,
        isFetching,
        isLoading,
        refetch,
        isError,
      };
};
