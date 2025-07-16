import AsyncStorage from '@react-native-async-storage/async-storage';
import { getRewardsSdkData, removeRewardsSdkData, setRewardsSdkData } from '../../utils/rewards-sdk';
import { REWARDS_SDK_APP_ID_KEY } from '../../constants/cache';

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
}));

describe('Rewards SDK App ID Utilities', () => {
  const mockAppId = { appId: 'test-app-id', rewardsUserId: 'test-user-id' };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('setRewardsAppId', () => {
    it('should call AsyncStorage.setItem with the correct arguments', async () => {
      await setRewardsSdkData(mockAppId);

      expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(REWARDS_SDK_APP_ID_KEY, JSON.stringify(mockAppId));
    });
  });

  describe('getRewardsSdkAppId', () => {
    it('returns the parsed value', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify(mockAppId));

      const result = await getRewardsSdkData();

      expect(AsyncStorage.getItem).toHaveBeenCalledWith(REWARDS_SDK_APP_ID_KEY);
      expect(result).toEqual(mockAppId); // deep equality
    });

    it('returns null if no value', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

      expect(await getRewardsSdkData()).toBeNull();
    });
  });

  describe('removeRewardsSdkAppId', () => {
    it('should call AsyncStorage.removeItem with the correct key', async () => {
      await removeRewardsSdkData();

      expect(AsyncStorage.removeItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith(REWARDS_SDK_APP_ID_KEY);
    });
  });
});
