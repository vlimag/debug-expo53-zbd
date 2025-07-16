import AsyncStorage from '@react-native-async-storage/async-storage';

// Constants
import { HAVE_SEEN_SDK_MSG_KEY, REWARDS_SDK_APP_ID_KEY } from '../constants/cache';
import { REWARDS_SDK_ROUTE } from '../constants/routes';

// Utils
import { zebe } from './zebe';
import { localGetToken } from './token';
import { navigate } from '../router/navigation-service';
import { safeJsonParse } from './string';

export const setRewardsSdkData = async (params: { appId: string; rewardsUserId: string }) =>
  await AsyncStorage.setItem(REWARDS_SDK_APP_ID_KEY, JSON.stringify(params));

export const getRewardsSdkData = async (): Promise<{
  appId: string;
  rewardsUserId: string;
}> => safeJsonParse(await AsyncStorage.getItem(REWARDS_SDK_APP_ID_KEY));

export const setHaveSeenRewardsSdkMsg = async () => await AsyncStorage.setItem(HAVE_SEEN_SDK_MSG_KEY, 'true');

export const getHaveSeenRewardsSdkMsg = async (): Promise<string | null> =>
  await AsyncStorage.getItem(HAVE_SEEN_SDK_MSG_KEY);

export const removeHaveSeenRewardsSdkMsg = async (): Promise<void> =>
  await AsyncStorage.removeItem(HAVE_SEEN_SDK_MSG_KEY);

export const removeRewardsSdkData = async (): Promise<void> => await AsyncStorage.removeItem(REWARDS_SDK_APP_ID_KEY);

export const handleSdkLink = async ({ rewardsUserId, appId }: { rewardsUserId?: string; appId?: string }) => {
  if (!appId || !rewardsUserId) return;
  const [, token] = await zebe(localGetToken());
  if (token) {
    setTimeout(() => {
      return navigate(REWARDS_SDK_ROUTE, {
        rewardsUserId,
        appId,
      });
    }, 1000);
    return;
  }
  setRewardsSdkData({ appId, rewardsUserId });
};
