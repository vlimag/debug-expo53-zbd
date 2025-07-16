import { useQuery } from 'react-query';

// Utils & Services
import { getZbdOffersUserContestEarnings } from '../../services/api';
import { newRelicLog, NewRelicLogLevel } from '../../services/new-relic';

// Utils
import { zebe } from '../../utils/zebe';

// Constants
import { EARN_USER_CONTEST_EARNINGS } from '../../constants/queries';
import { FeaturesEnum } from '../../constants/analytics';

export const useUserContestEarnings = ({ enabled }: { enabled: boolean }) => {
  const fetchUserContestEarnings = async () => {
    const [error, result] = await zebe(getZbdOffersUserContestEarnings());
    if (error) {
      // Tracking in NR
      newRelicLog({
        message: 'Error fetching user contest earnings',
        eventName: 'app_user_contest_earnings_error',
        level: NewRelicLogLevel.Error,
        error,
        errorMessage: JSON.stringify(error),
        feature: FeaturesEnum.Earn,
        action: 'fetchUserContestEarnings',
      });
      throw error;
    }
    if (result?.data?.success) return result.data.data;
    return null;
  };

  return useQuery({
    queryKey: [EARN_USER_CONTEST_EARNINGS],
    refetchOnMount: false,
    queryFn: fetchUserContestEarnings,
    enabled,
  });
};
