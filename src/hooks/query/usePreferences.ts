import { useSelector } from 'react-redux';
import { useQuery, useMutation, useQueryClient } from 'react-query';

// Constants
import { MAGNETO_USER_PREFERENCES } from '../../constants/queries';
import { USER_PREFERENCES_CACHE_KEY } from '../../constants/cache';

// Utils & Services
import { withErrorLogging } from '../../utils/crash-handlers';
import { getUserPreferences, updateUserPreferences } from '../../services/api';
import CacheService from '../../services/cache';

// Selectors
import { selectAccountUserId } from '../../selectors/account';

// Types
import { UserPreferencesResponse } from '../../types/api';

const placeholderData = {
  preferences: {},
  updateUserPreferences: () => {},
  isLoading: false,
  isUpdating: false,
  refetch: () => {},
  error: true,
  isError: true,
};

export const usePreferences = (): {
  preferences: UserPreferencesResponse;
  isLoading: boolean;
  error?: boolean;
  refetch: () => void;
  isError: boolean;
  isUpdating: boolean;
  isErrorLoadingPreferences?: boolean;
  updateUserPreferences: (options: { country?: string; requestAccountDeletion?: boolean }) => void;
} => {
  const userId = useSelector(selectAccountUserId);
  const queryClient = useQueryClient();

  const fetchUserPreferences = async () => {
    const response = await getUserPreferences();
    if (response?.data?.success) {
      CacheService.setValue(USER_PREFERENCES_CACHE_KEY, response.data.data);
      return response.data.data || {};
    }
  };

  const { data, isLoading, refetch, isError } = useQuery({
    queryKey: [MAGNETO_USER_PREFERENCES, userId],
    queryFn: fetchUserPreferences,
    onError: () => {},
    retry: false,
    refetchOnMount: false,
  });

  const update = async (options) => {
    const response = await updateUserPreferences(options);
    if (response?.data?.success) {
      CacheService.setValue(USER_PREFERENCES_CACHE_KEY, response.data.data);
      return response.data.data;
    }
  };

  const mutation = useMutation(update, {
    onSuccess: (data) => {
      // update query data
      queryClient.setQueryData([MAGNETO_USER_PREFERENCES, userId], data);
    },
  });

  return !isError
    ? {
        preferences: data,
        updateUserPreferences: mutation.mutate,
        isError: mutation.isError,
        refetch: withErrorLogging(refetch),
        isLoading,
        isUpdating: mutation.isLoading,
      }
    : placeholderData;
};
