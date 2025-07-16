import { useSelector } from 'react-redux';
import { useQuery } from 'react-query';

// Constants
import { MAGNETO_REFERRED_USERS } from '../../constants/queries';

// Utils & Services
import { withErrorLogging } from '../../utils/crash-handlers';
import { getReferredUsers } from '../../services/api';
import { toastError } from '../../utils/toast';

// Selectors
import { selectAccountUserId } from '../../selectors/account';

// Types
import { ReferredUsersResponse } from '../../types/api';

const placeholderData = {
  referred: {},
  isFetching: false,
  refetch: () => {},
  isError: true,
};

export const useReferredUsers = ({ enabled }: { enabled?: boolean } = {}): {
  referred: ReferredUsersResponse;
  isError: boolean;
  isFetching: boolean;
  refetch: () => void;
} => {
  const userId = useSelector(selectAccountUserId);

  const fetchReferredUsers = async () => {
    const response = await getReferredUsers();
    if (response?.data?.success) {
      return response.data.data || { code: '', success: false };
    }
    return { code: '', success: false };
  };

  const { data, isFetching, refetch, isError } = useQuery({
    queryKey: [MAGNETO_REFERRED_USERS, userId],
    queryFn: fetchReferredUsers,
    onError: () => toastError('There was an error. Please try again later.'),
    retry: false,
    refetchOnMount: false,
    staleTime: 1 * 1000,
    enabled,
  });

  return isError
    ? { ...placeholderData, isError: true }
    : {
        referred: (data || placeholderData.referred) as ReferredUsersResponse,
        isError,
        refetch: withErrorLogging(refetch),
        isFetching,
      };
};
