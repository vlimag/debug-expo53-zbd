import { useQuery } from 'react-query';
import { useSelector } from 'react-redux';

// Services
import { getBirthday } from '../../services/api';

// Constants
import { BIRTHDAY_QUERY } from '../../constants/queries';

// Selectors
import { selectAccountUserId, selectUserEmail } from '../../selectors/account';

// Actions
import { setIsCheckingOnboarding } from '../../actions/app-setting';

// Hooks
import { useAppDispatch } from '../redux';

// Utils
import { getE2EBdayCheckEnabled, isProwlerUser, shouldApplyE2EMocksWithEmail } from '../../utils/e2e-tests';

/**
 * if platform is down, fetch birthday wont work, but we return true instead to useOnboarding,
 * preventing the app from getting stuck in onboarding screen
 * @returns {object} data, isFetching, refetch, isLoading
 */
export const useBirthday = () => {
  const userId = useSelector(selectAccountUserId);
  const dispatch = useAppDispatch();
  const userEmail: string = useSelector(selectUserEmail);

  const fetchBday = async () => {
    try {
      const response = await getBirthday();
      if (response?.data?.data) {
        const bdayValue = response.data.data.dateOfBirth?.value;
        if (shouldApplyE2EMocksWithEmail({ email: userEmail }) && !isProwlerUser({ email: userEmail })) {
          const bdayCheckEnabled = await getE2EBdayCheckEnabled();
          if (!bdayCheckEnabled) return null;
          return bdayValue;
        }
        return bdayValue;
      }
      return '';
    } catch (err) {
      return '';
    }
  };

  const { data, isFetching, refetch, isLoading } = useQuery({
    queryKey: [BIRTHDAY_QUERY],
    queryFn: fetchBday,
    onSuccess: () => setTimeout(() => dispatch(setIsCheckingOnboarding(false)), 1000),
    onError: () => setTimeout(() => dispatch(setIsCheckingOnboarding(false)), 1000),
    retry: false,
    enabled: Boolean(userId),
    staleTime: 60 * 1000,
  });

  return { data, isFetching, refetch, isLoading };
};
