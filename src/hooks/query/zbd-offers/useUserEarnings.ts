import { useQuery } from 'react-query';

// Constants
import { GET_USER_EARNINGS } from '../../../constants/queries';
import { FeaturesEnum } from '../../../constants/analytics';

// Utils
import { zebe } from '../../../utils/zebe';
// Services
import { newRelicLog, NewRelicLogLevel } from '../../../services/new-relic';
import { getZbdOffersUserEarnings } from '../../../services/api';

export const useUserEarnings = ({ selectedUserOffers }: { selectedUserOffers: boolean }) => {
  const fetchUserEarnings = async () => {
    const [error, result] = await zebe(getZbdOffersUserEarnings());
    if (error) {
      // Tracking in NR
      newRelicLog({
        message: 'Error fetching user earnings',
        eventName: 'app_user_earnings_error',
        level: NewRelicLogLevel.Error,
        error,
        errorMessage: JSON.stringify(error),
        feature: FeaturesEnum.ZbdOffers,
        action: 'fetchUserEarnings',
      });
      throw error;
    }
    console.log('result', result);
    if (result?.data?.success) return result.data.data;
    return null;
  };

  const {
    data: userEarningsData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: [GET_USER_EARNINGS],
    enabled: selectedUserOffers,
    refetchOnMount: false,
    queryFn: fetchUserEarnings,
  });

  return {
    isErrorUserEarnings: isError,
    isLoadingUserEarnings: isLoading,
    data: userEarningsData ?? { totalEarnings: 0, pendingEarnings: 0, totalEarningsUsd: 0 },
  };
};
