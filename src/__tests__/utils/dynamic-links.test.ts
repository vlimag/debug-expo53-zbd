import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  setReferralParams,
  getReferralParams,
  removeReferralParams,
  setSocialAuthParams,
  removeSocialAuthParams,
} from '../../utils/dynamic-links';
import { REFERRAL_PARAMS, SOCIAL_AUTH_PARAMS } from '../../constants/dynamic-links';

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn().mockResolvedValue(null),
  getItem: jest.fn().mockResolvedValue(null),
  removeItem: jest.fn().mockResolvedValue(null),
}));

jest.mock('../../router/navigation-service', () => ({
  navigate: jest.fn(),
}));

describe('Auth Params Utilities', () => {
  const mockReferralValue = 'sampleReferral';
  const mockSocialAuthParams = {
    QRCodeZClient: 'test-client',
    hash: 'test-hash',
  };

  beforeEach(() => {
    // Reset calls and mock return values before each test
    jest.clearAllMocks();
  });

  // REFERRAL PARAMS
  describe('setReferralParams', () => {
    it('should call AsyncStorage.setItem with the correct arguments', async () => {
      await setReferralParams(mockReferralValue);
      expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(REFERRAL_PARAMS, mockReferralValue);
    });
  });

  describe('getReferralParams', () => {
    it('should call AsyncStorage.getItem and return the value', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(mockReferralValue);

      const result = await getReferralParams();
      expect(AsyncStorage.getItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.getItem).toHaveBeenCalledWith(REFERRAL_PARAMS);
      expect(result).toBe(mockReferralValue);
    });

    it('should return null if there is no stored referral param', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

      const result = await getReferralParams();
      expect(result).toBeNull();
    });
  });

  describe('removeReferralParams', () => {
    it('should call AsyncStorage.removeItem with the correct key', async () => {
      await removeReferralParams();
      expect(AsyncStorage.removeItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith(REFERRAL_PARAMS);
    });
  });

  // SOCIAL AUTH PARAMS
  describe('setSocialAuthParams', () => {
    it('should call AsyncStorage.setItem with the correct key and JSON-stringified params', async () => {
      // 1) Pass in an object (if that's how your real code is meant to work)
      await setSocialAuthParams(mockSocialAuthParams);

      // 2) We expect we stored the JSON.stringify'd version
      expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(SOCIAL_AUTH_PARAMS, JSON.stringify(mockSocialAuthParams));
    });
  });

  describe('removeSocialAuthParams', () => {
    it('should call AsyncStorage.removeItem with the correct key', async () => {
      await removeSocialAuthParams();

      expect(AsyncStorage.removeItem).toHaveBeenCalledTimes(1);
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith(SOCIAL_AUTH_PARAMS);
    });
  });
});
