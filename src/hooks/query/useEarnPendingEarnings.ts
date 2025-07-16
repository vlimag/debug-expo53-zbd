/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import { useQuery } from 'react-query';
import { useSelector } from 'react-redux';

// Services
import { getEarnPendingEarnings } from '../../services/api';

// Constants
import { EARN_PENDING_EARNINGS } from '../../constants/queries';

// Selectors
import { selectAccountUserId } from '../../selectors/account';

export const useEarnPendingEarnings = () => {
  const userId = useSelector(selectAccountUserId);
  const fetchPendingEarnings = async () => {
    const data = await getEarnPendingEarnings();
    if (data.data.success) return data.data.data;
    throw new Error(data.data.message || 'Unknown error occurred');
  };
  return useQuery({
    queryKey: [EARN_PENDING_EARNINGS],
    queryFn: fetchPendingEarnings,
    staleTime: 3600 * 1000,
    cacheTime: 86400 * 1000,
    enabled: !!userId,
  });
};
