import { useQuery } from 'react-query';
import { useCallback, useState } from 'react';
import { useSelector } from 'react-redux';

// Constants
import { ONBOARDING_QUEST_CACHE_KEY } from '../../constants/cache';
import { ONBOARDING_QUEST_CONFIG } from '../../constants/queries';

// Services
import CacheService from '../../services/cache';
import { ackQuestExpired, claimOnboardingQuest, getOnboardingQuestConfig } from '../../services/api';

// Hooks
import { useAds } from './useAds';
import { usePreferences } from './usePreferences';
import { useFingerprint } from '../useFingerprint';
import { useQuestTracking } from '../useQuestTracking';

// Utils
import { zebe } from '../../utils/zebe';
import { toastError } from '../../utils/toast';
import { queryClient } from '../../utils/react-query';
import { isOlderThanDays } from '../../utils/datetime';
import { withErrorLogging } from '../../utils/crash-handlers';

// Selectors
import { selectAccountCreatedAt } from '../../selectors/account';

// Types
import { OnboardinQuestResponse } from '../../types/api';
import { QuestType } from '../../types/earn';

type OnboardingQuestHookReturnType = { bonus_amount?: number; quests: QuestType[] };

export const useOnboardingQuest = ({
  options,
}: {
  options?: { enabled: boolean };
} = {}): {
  data: OnboardingQuestHookReturnType;
  isFetching: boolean;
  isLoading: boolean;
  isError: boolean;
  handleClaim: (
    onboardinQuestResultId: string,
    setIsModalVisible: (value: boolean) => void,
    setClaimedAmount: (value: number) => void
  ) => Promise<boolean | void>;
  setState: (value: boolean) => void;
  handleAckExpired: (onboardinQuestResultId: string) => void;
  refetch: () => void;
} => {
  const { isLoading: isPrefLoading } = usePreferences();
  const [state, setState] = useState<boolean>(false);
  const { data: fingerPrintData } = useFingerprint();
  const { data: adsConfig } = useAds();

  const userCreatedAt = useSelector(selectAccountCreatedAt);

  const fetchOnboardinQuestConfig = useCallback(async (): Promise<{ bonus_amount?: number; quests: QuestType[] }> => {
    // Should not refetch if user is older than 45 days or
    // if cache is not older than 15 minutes
    if (isOlderThanDays(userCreatedAt, 45) || !(await CacheService.isOlderThanMinutes(ONBOARDING_QUEST_CACHE_KEY, 30)))
      return { quests: [] };
    const response: OnboardinQuestResponse = await getOnboardingQuestConfig();
    if (response?.data?.data) {
      if (!response.data.data?.quests?.length) {
        // Caching that this user has no available quests
        // and therefore not calling the endpoint anymore in the future
        CacheService.setValue(ONBOARDING_QUEST_CACHE_KEY, true);
      }
      return response.data.data as OnboardingQuestHookReturnType;
    }
  }, [isPrefLoading, userCreatedAt]);

  const { data, isFetching, isLoading, isError, refetch } = useQuery({
    queryKey: [ONBOARDING_QUEST_CONFIG, state],
    queryFn: fetchOnboardinQuestConfig,
    onError: () => {},
    retry: false,
    refetchOnMount: false,
    enabled: !!adsConfig && !!(fingerPrintData === false) && !!options?.enabled,
  });

  const safeData = (data ?? {}) as OnboardingQuestHookReturnType;

  // Track status of the onboarding quest
  const { endQuest } = useQuestTracking(data?.[0]?.offersData?.length);

  const handleClaim = useCallback(
    async (
      onboardinQuestResultId: string,
      setIsModalVisible: (value: boolean) => void,
      setClaimedAmount: (value: number) => void
    ): Promise<boolean | void> => {
      const [error, result] = await zebe(
        claimOnboardingQuest({
          onboardinQuestResultId,
        })
      );
      if (error) return toastError('Failed to claim rewards. Please try again.');
      if (result) {
        setClaimedAmount(result.data?.data?.bonusAmount ?? null);
        endQuest(data?.bonus_amount ?? null);
        setIsModalVisible(true);
        return true;
      }
    },
    []
  );

  const handleAckExpired = useCallback(
    async (onboardinQuestResultId: string) => {
      const [error, result] = await zebe(
        ackQuestExpired({
          onboardinQuestResultId,
        })
      );
      if (error) console.log('Failed to ack expired quest');
      if (result) {
        setState(true);
        queryClient.invalidateQueries([ONBOARDING_QUEST_CONFIG]);
      }
    },
    [queryClient, refetch]
  );

  return {
    data: safeData,
    isFetching,
    isLoading,
    isError,
    handleClaim,
    setState,
    handleAckExpired,
    refetch: withErrorLogging(refetch),
  };
};
