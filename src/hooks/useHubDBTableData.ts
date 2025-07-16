import { useState, useEffect } from 'react';
import { getHubDBTable } from '../services/api';
import { zebe } from '../utils/zebe';

// Custom hook for fetching HubDB data
export const useGetHubDbData = (tableId: string) => {
  const [data, setdata] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Prevent fetching if no tableId is provided
    if (!tableId) return;

    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [err, res] = await zebe(getHubDBTable(tableId));
        if (err) setError(error);
        if (res?.data?.success) setdata(res.data?.data);
      } catch (error) {
        setError(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [tableId]);

  return { data, isLoading, error };
};
