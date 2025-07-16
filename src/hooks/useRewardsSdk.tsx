import { useQuery, useMutation } from 'react-query';
import { useState, useEffect } from 'react';

// Services
import { getRewards, postRewardLink } from '../services/api';

// Constants
import { REWARDS_SDK } from '../constants/queries';

// Utils
import { getVisitorData } from '../utils/get-visitor-data';
import { trackLinkSdkFailed } from '../analytics/mixpanel/events';
import { toastError } from '../utils/toast';
import { EventProviders } from '../constants/analytics';

// Types
import type { RewardsUser } from '../types/rewards-sdk';

type Rewards = {
  data: { data: { rewardsUsers: RewardsUser[] } };
};

export const useRewardsSdk = ({
  rewardsUserId,
  appId,
  enabled = true,
}: {
  rewardsUserId?: string;
  appId?: string;
  enabled?: boolean;
}) => {
  const [visitorId, setVisitorId] = useState<string | null>(null);
  const [isLinked, setIsLinked] = useState(false);

  useEffect(() => {
    const fetchVisitorData = async () => {
      const { visitorId } = await getVisitorData();
      setVisitorId(visitorId);
    };

    fetchVisitorData();
  }, []);

  const filteredRewardsUserItem = ({ rewardsUsers }: { rewardsUsers: RewardsUser[] }) => {
    const latestPlayed = rewardsUsers.length > 0 ? rewardsUsers[rewardsUsers.length - 1] : null;
    if (appId) {
      return rewardsUsers.find((reward) => reward.name === appId) || latestPlayed;
    }
    return latestPlayed;
  };

  const fetchRewards = async () => {
    if (!visitorId && !rewardsUserId) throw new Error('No valid ID found for fetching rewards');
    try {
      const response = (await getRewards(rewardsUserId, visitorId)) as Rewards;

      const rewardsUsers = response.data.data.rewardsUsers;
      return filteredRewardsUserItem({ rewardsUsers });

      // Mock data for testing
      // return {
      //   createdAt: '2024-10-29T14:15:30.847Z',
      //   deepLink: null,
      //   description: 'SDK Demo for Fumb Mode',
      //   iconUrl: null,
      //   name: 'SDK Demo',
      //   rewardsAppId: 'b995d4d8-0826-4607-8a2c-6096a3beb90e',
      //   rewardsUserId: '62b259c9-1eab-433d-ab72-4c6762ed2c1f',
      // };
    } catch (error) {
      console.log('Error fetching rewards:', error);
      throw error;
    }
  };

  const handleError = ({ errorMessage }: { errorMessage: string }) => {
    const sdkData = {
      rewardsUserId,
      appId,
    };
    trackLinkSdkFailed({
      ...sdkData,
      errorMessage,
      analyticsTargets: [EventProviders.MixPanel, EventProviders.NewRelic],
    });
    toastError('Failed to link. Please try again later.');
  };

  const linkRewardsMutation = useMutation({
    mutationFn: async (rewardsUserId: string): Promise<{ success: boolean }> => {
      const res = await postRewardLink(rewardsUserId);
      if (!res?.data?.success) {
        const errorMessage = res?.data?.message || JSON.stringify(res?.data || {});
        handleError({ errorMessage });
      }
      return res?.data;
    },
    onError: (error) => {
      handleError({ errorMessage: String(error) });
    },
    onSuccess: (data) => {
      console.log('Success linking rewards:', data);
      setIsLinked(true);
    },
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [REWARDS_SDK, visitorId],
    queryFn: fetchRewards,
    enabled: Boolean(visitorId || rewardsUserId) && enabled,
    retry: false,
  });

  return {
    data,
    isLoading,
    isError,
    refetch,
    linkRewards: linkRewardsMutation.mutateAsync,
    isLinking: linkRewardsMutation.isLoading,
    linkError: linkRewardsMutation.error,
    isLinked,
  };
};
