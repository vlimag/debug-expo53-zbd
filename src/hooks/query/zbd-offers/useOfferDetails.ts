import { useQuery } from 'react-query';

// Services
import { newRelicLog, NewRelicLogLevel } from '../../../services/new-relic';
import { getZbdOfferDetails } from '../../../services/api';
import { zebe } from '../../../utils/zebe';

// Utils
import { toastError } from '../../../utils/toast';

// Constants
import { FeaturesEnum } from '../../../constants/analytics';
import { GET_OFFER_DETAILS } from '../../../constants/queries';

type UseOfferDetailsProps = {
  offerId?: string;
  sessionId?: string;
};

export const useOffersDetails = ({ offerId, sessionId }: UseOfferDetailsProps) => {
  const fetchOfferDetails = async () => {
    if (!offerId || !sessionId) {
      toastError('There was an error. Please try again.');
      throw new Error('OfferId or sessionId is missing');
    }
    const [error, result] = await zebe(
      getZbdOfferDetails({
        offerId,
        sessionId,
      })
    );
    if (error) {
      // Tracking in NR
      newRelicLog({
        message: 'Error fetching offer details',
        eventName: 'app_offer_details_error',
        level: NewRelicLogLevel.Error,
        error,
        errorMessage: JSON.stringify(error),
        feature: FeaturesEnum.ZbdOffers,
        action: 'fetchOfferDetails',
      });
      throw error;
    }
    return result?.data?.data;
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: [GET_OFFER_DETAILS, offerId, sessionId],
    queryFn: fetchOfferDetails,
    enabled: Boolean(offerId),
    refetchOnMount: true,
    onError: (err) => {
      console.error('Failed fetching offers details:', err);
    },
  });

  return {
    data,
    isLoading,
    isError,
  };
};
