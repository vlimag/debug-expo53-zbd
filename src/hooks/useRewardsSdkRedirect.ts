import { useEffect } from 'react';
import { useSelector } from 'react-redux';

// Utils
import { navigate } from '../router/navigation-service';
import { getRewardsSdkData } from '../utils/rewards-sdk';

// Constants
import { REWARDS_SDK_ROUTE } from '../constants/routes';

// Selectors
import { selectIsFromOnboarding } from '../selectors/appSetting';

export const useRewardsSdkRedirect = () => {
  const isFromOnboarding = useSelector(selectIsFromOnboarding);
  useEffect(() => {
    const checkAndRedirect = async () => {
      try {
        const { appId, rewardsUserId } = (await getRewardsSdkData()) || {};
        if (appId && rewardsUserId && isFromOnboarding === false) {
          setTimeout(() => navigate(REWARDS_SDK_ROUTE, { appId, rewardsUserId }), 2000);
        }
      } catch (err) {
        console.error('Failed to load Rewards SDK App ID', err);
      }
    };
    checkAndRedirect();
  }, [isFromOnboarding]);
};
