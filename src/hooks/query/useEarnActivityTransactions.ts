/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import { useInfiniteQuery } from 'react-query';
import { useMemo } from 'react';

// Services
import { getEarnActivity } from '../../services/api';
import { newRelicLog, NewRelicLogLevel } from '../../services/new-relic';

// Constants
import { EARN_ACTIVITY } from '../../constants/queries';

export const useEarnActivityTransactions = () => {
  const fetchEarnActivity = async ({ pageParam = 1 }) => {
    try {
      const response = await getEarnActivity({ page: pageParam });
      if (!response?.data) throw new Error('Invalid response');
      if (response.data.success) return response.data.data;
      throw new Error(response.data.message || 'Unknown error occurred');
    } catch (err) {
      newRelicLog({
        message: 'Error fetching earn activity',
        eventName: 'app_earn_activity_error',
        level: NewRelicLogLevel.Error,
        error: err,
      });
      throw new Error(err || 'failed to fetch earn activity');
    }
  };

  const { data, isFetching, fetchNextPage, hasNextPage, refetch } = useInfiniteQuery({
    queryKey: [EARN_ACTIVITY],
    queryFn: fetchEarnActivity,
    staleTime: 3600 * 1000,
    cacheTime: 3600 * 1000,
    getNextPageParam: (lastPageData) => (lastPageData.items.length ? lastPageData.page + 1 : null),
    keepPreviousData: true,
  });

  const transactions = useMemo(() => data?.pages.flatMap((page) => page.items.map((trx) => trx)) ?? [], [data]);

  return {
    transactions,
    isFetching,
    fetchNextPage,
    hasNextPage,
    refetch,
  };
};
