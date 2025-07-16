import { useQuery } from 'react-query';
import { useCallback } from 'react';

// Constants
import { POLL_STREAK } from '../../constants/queries';
import { DEFAULT_POLL_STREAK_ERROR_MESSAGE } from '../../constants/polls';

// Services
import { getPollStreak } from '../../services/api';

// Utils
import { zebe } from '../../utils/zebe';

export const usePollStreak = (): {
  streakCount: number;
  isLoading: boolean;
  error?: string;
  refetch?: () => void;
} => {
  const fetchPollStreak = useCallback(async () => {
    const [error, result] = await zebe(getPollStreak());

    if (error || !result.data?.success) {
      throw error?.message ?? DEFAULT_POLL_STREAK_ERROR_MESSAGE;
    }

    return result.data.data.streak;
  }, []);
  const { data, isLoading, error, status, refetch, isRefetching } = useQuery({
    queryKey: [POLL_STREAK],
    queryFn: fetchPollStreak,
    onError: () => {},
    retry: 3,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
  return {
    isLoading: isLoading || isRefetching,
    streakCount: data,
    error: status !== 'loading' && error ? String(error) : undefined,
    refetch,
  };
};
