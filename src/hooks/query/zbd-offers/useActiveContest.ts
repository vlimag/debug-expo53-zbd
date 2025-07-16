import { useQuery } from 'react-query';

// Utils & Services
import { zebe } from '../../../utils/zebe';

// Services
import { newRelicLog, NewRelicLogLevel } from '../../../services/new-relic';
import { getZbdOffersActiveContest } from '../../../services/api';

// Constants
import { GET_ACTIVE_CONTEST } from '../../../constants/queries';
import { FeaturesEnum } from '../../../constants/analytics';

export const useActiveContest = ({ enabled }: { enabled: boolean }) => {
  const fetchActiveContest = async () => {
    const [error, result] = await zebe(getZbdOffersActiveContest());
    if (error) {
      // Tracking in NR
      newRelicLog({
        message: 'Error fetching active contest',
        eventName: 'app_active_contest_error',
        level: NewRelicLogLevel.Error,
        error,
        errorMessage: JSON.stringify(error),
        feature: FeaturesEnum.ZbdOffers,
        action: 'fetchActiveContest',
      });
      throw error;
    }
    if (result?.data?.success) return result.data.data;
    return null;
  };

  return useQuery({
    queryKey: [GET_ACTIVE_CONTEST],
    refetchOnMount: false,
    queryFn: fetchActiveContest,
    enabled,
  });
};
