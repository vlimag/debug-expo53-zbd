import { useQuery } from 'react-query';

// Utils
import { zebe } from '../../../utils/zebe';

// Services
import { getZbdOffersUserContestEntries } from '../../../services/api';
import { newRelicLog, NewRelicLogLevel } from '../../../services/new-relic';

// Constants
import { GET_USER_CONTEST_ENTRIES } from '../../../constants/queries';
import { FeaturesEnum } from '../../../constants/analytics';

export const useUserContestEntries = ({ enabled }: { enabled: boolean }) => {
  const fetchUserContestEntries = async () => {
    const [error, result] = await zebe(getZbdOffersUserContestEntries());
    if (error) {
      // Tracking in NR
      newRelicLog({
        message: 'Error fetching user contest entries',
        eventName: 'app_user_contest_entries_error',
        level: NewRelicLogLevel.Error,
        error,
        errorMessage: JSON.stringify(error),
        feature: FeaturesEnum.ZbdOffers,
        action: 'fetchUserContestEntries',
      });
      throw error;
    }
    if (result?.data?.success) return result.data.data;
    return null;
  };

  return useQuery({
    queryKey: [GET_USER_CONTEST_ENTRIES],
    refetchOnMount: false,
    queryFn: fetchUserContestEntries,
    enabled,
  });
};
