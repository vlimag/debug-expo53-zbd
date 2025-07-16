import { useQuery } from 'react-query';
import { useCallback, useState } from 'react';

// Constants
import { EventProviders } from '../../constants/analytics';
import { ARCADE_QUEST_CACHE_KEY } from '../../constants/cache';
import { ARCADE_QUEST_CONFIG } from '../../constants/queries';

// Services
import CacheService from '../../services/cache';
import { expireArcadeQuest, getArcadeQuestConfig, startArcadeQuest, claimArcadeQuest } from '../../services/api';

// Hooks
import { usePreferences } from './usePreferences';
import { useFingerprint } from '../useFingerprint';

// Utils
import { zebe } from '../../utils/zebe';
import { toastError, toastSuccess } from '../../utils/toast';
import { queryClient } from '../../utils/react-query';
import { withErrorLogging } from '../../utils/crash-handlers';

// Analytics
import { trackArcardeQuestStarted } from '../../analytics/mixpanel/events';

// Types
import { ArcadeQuestHookResponse } from '../../types/earn';

export const useArcadeQuest = (): {
  data: ArcadeQuestHookResponse;
  isFetching: boolean;
  isLoading: boolean;
  isError: boolean;
  state: boolean;
  startQuest: () => void;
  handleClaim: (
    setIsModalVisible: (value: boolean) => void,
    setClaimedAmount: (value: number) => void
  ) => Promise<boolean | void>;
  setState: (value: boolean) => void;
  expireQuest: () => void;
  refetch: () => void;
} => {
  const { isLoading: isPrefLoading } = usePreferences();
  const [state, setState] = useState<boolean>(false);
  const { data: fingerPrintData } = useFingerprint();

  const fetchArcadeQuestConfig = useCallback(async (): Promise<ArcadeQuestHookResponse> => {
    try {
      const shouldRefetch = await CacheService.isOlderThanMinutes(ARCADE_QUEST_CACHE_KEY, 5);
      const cachedValue: ArcadeQuestHookResponse = await CacheService.getValueNoAuth(ARCADE_QUEST_CACHE_KEY);
      if (!shouldRefetch && cachedValue) return cachedValue;
      const [, result] = await zebe(getArcadeQuestConfig());
      if (result?.data?.success) {
        CacheService.setValue(ARCADE_QUEST_CACHE_KEY, result.data.data);
        return result.data.data;
      }
    } catch (error) {
      console.log('Error fetching arcade quest config', error);
    }
  }, [isPrefLoading]);

  const { data, isFetching, isLoading, isError, refetch } = useQuery({
    queryKey: [ARCADE_QUEST_CONFIG, state],
    queryFn: fetchArcadeQuestConfig,
    onError: () => {},
    retry: false,
    refetchOnMount: false,
    enabled: !!(fingerPrintData === false),
  });

  const handleClaim = useCallback(
    async (
      setIsModalVisible: (value: boolean) => void,
      setClaimedAmount: (value: number) => void
    ): Promise<boolean | void> => {
      const [error, result] = await zebe(claimArcadeQuest());
      if (error) return toastError('Failed to claim rewards. Please try again.');
      if (result) {
        setClaimedAmount(result.data?.data?.bonusAmount ?? null);
        setIsModalVisible(true);
        return true;
      }
    },
    []
  );

  const startQuest = useCallback(async (): Promise<boolean | undefined> => {
    const [error, result] = await zebe(startArcadeQuest());
    if (error) {
      toastError('Failed to start quest. Please try again.');
      return;
    }
    if (result) {
      queryClient.invalidateQueries([ARCADE_QUEST_CONFIG]);
      toastSuccess('Arcade Quest started!');
      trackArcardeQuestStarted({
        analyticsTargets: [EventProviders.MixPanel, EventProviders.AppsFlyer],
      });
      return true;
    }
  }, []);

  const expireQuest = useCallback(async () => {
    const [error, result] = await zebe(expireArcadeQuest());
    if (error) console.log('Failed to expire quest');
    if (result) {
      setState(true);
      queryClient.invalidateQueries([ARCADE_QUEST_CONFIG]);
    }
  }, [queryClient, refetch]);

  return {
    data: (data ?? {}) as ArcadeQuestHookResponse,
    isFetching,
    isLoading,
    isError,
    handleClaim,
    expireQuest,
    setState,
    state,
    startQuest,
    refetch: withErrorLogging(refetch),
  };
};
