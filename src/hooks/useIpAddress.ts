import { useQuery } from 'react-query';
import { useCallback } from 'react';

// Services
import { getIpAddress } from '../services/api';

// Constants
import { FETCH_USER_IP_ADDRESS } from '../constants/queries';
import { zebe } from '../utils/zebe';

// Types
import type { IpAddressResponse } from '../types/services/responses';

export const useIpAddress = () => {
  const fetchIpAddress = useCallback(async () => {
    const [error, result] = await zebe(getIpAddress());

    if (error || !result.data?.success) throw null;

    return (result.data.data as unknown as IpAddressResponse).ip;
  }, []);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [FETCH_USER_IP_ADDRESS],
    queryFn: fetchIpAddress,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  return {
    data,
    isLoading,
    isError,
    refetch,
  };
};
