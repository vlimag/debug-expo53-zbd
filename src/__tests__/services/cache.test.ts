import AsyncStorage from '@react-native-async-storage/async-storage';

// Services
import CacheService from '../../services/cache';

jest.mock('@react-native-async-storage/async-storage');

describe('CacheService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    CacheService.setUserId('testUser');
  });

  it('should set and get userId correctly', () => {
    CacheService.setUserId('newUser');
    expect(CacheService.getUserId()).toBe('newUser');
  });

  it('should store value in AsyncStorage', async () => {
    await CacheService.setValue('testKey', 'testValue');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'testUser_testKey',
      expect.stringContaining('"value":"testValue"')
    );
  });

  it('should handle errors', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(new Error('Test error'));

    await CacheService.setValue('testKey', 'testValue');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to store data in AsyncStorage', expect.any(Error));

    consoleErrorSpy.mockRestore();
  });

  it('should store value in AsyncStorage without userId', async () => {
    await CacheService.setValueNoAuth('testKey', 'testValue');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('testKey', expect.stringContaining('"value":"testValue"'));
  });

  it('should retrieve value from AsyncStorage', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
      JSON.stringify({ value: 'testValue', timestamp: Date.now() })
    );
    const result = await CacheService.getValue('testKey');
    expect(result).toBe('testValue');
  });

  it('should return null if value is not found', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);
    const result = await CacheService.getValue('testKey');
    expect(result).toBeNull();
  });

  it('should validate metadata using auth', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
      JSON.stringify({
        value: 'testValue',
        timestamp: Date.now(),
        metadata: { country: 'US' },
      })
    );
    const result = await CacheService.getValue('testKey', { country: 'US' });
    expect(result).toBe('testValue');

    const invalidResult = await CacheService.getValue('testKey', { country: 'CA' });
    expect(invalidResult).toBeNull();
  });

  it('should validate metadata not using auth', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
      JSON.stringify({
        value: 'testValue',
        timestamp: Date.now(),
        metadata: { country: 'US' },
      })
    );
    const result = await CacheService.getValueNoAuth('testKey', { country: 'US' });
    expect(result).toBe('testValue');

    const invalidResult = await CacheService.getValueNoAuth('testKey', { country: 'CA' });
    expect(invalidResult).toBeNull();
  });

  it('should retrieve value from AsyncStorage without userId', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
      JSON.stringify({ value: 'testValue', timestamp: Date.now() })
    );
    const result = await CacheService.getValueNoAuth('testKey');
    expect(result).toBe('testValue');
  });

  it('should return true if data is older than specified days', async () => {
    const oldDate = new Date();
    oldDate.setDate(oldDate.getDate() - 2);
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify({ timestamp: oldDate.getTime() }));
    const result = await CacheService.isOlderThanDays('testKey', 1);
    expect(result).toBe(true);
  });

  it('should return false if data is not older than specified days', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify({ timestamp: Date.now() }));
    const result = await CacheService.isOlderThanDays('testKey', 1);
    expect(result).toBe(false);
  });

  it('should return true if data is older than specified hours', async () => {
    const oldDate = new Date();
    oldDate.setHours(oldDate.getHours() - 2);
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify({ timestamp: oldDate.getTime() }));
    const result = await CacheService.isOlderThanHours('testKey', 1);
    expect(result).toBe(true);
  });

  it('should return true if data is older than specified minutes', async () => {
    const oldDate = new Date();
    oldDate.setMinutes(oldDate.getMinutes() - 2);
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify({ timestamp: oldDate.getTime() }));
    const result = await CacheService.isOlderThanMinutes('testKey', 1);
    expect(result).toBe(true);
  });

  it('should return true if data is older than today', async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify({ timestamp: yesterday.getTime() }));
    const result = await CacheService.isOlderThanToday('testKey');
    expect(result).toBe(true);
  });

  it('should return false if data is from today', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify({ timestamp: Date.now() }));
    const result = await CacheService.isOlderThanToday('testKey');
    expect(result).toBe(false);
  });

  it('should clear all cache for the current user', async () => {
    (AsyncStorage.getAllKeys as jest.Mock).mockResolvedValueOnce(['testUser_key1', 'testUser_key2', 'otherUser_key']);
    await CacheService.clearCacheForUser();
    expect(AsyncStorage.multiRemove).toHaveBeenCalledWith(['testUser_key1', 'testUser_key2']);
  });

  it('should remove the specified key from AsyncStorage', async () => {
    await CacheService.invalidateCache('testKey');
    expect(AsyncStorage.removeItem).toHaveBeenCalledWith('testUser_testKey');
  });
});
