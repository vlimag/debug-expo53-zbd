/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

// Mock all external dependencies FIRST before any imports

import { Platform } from 'react-native';
import { AppEventsLogger } from 'react-native-fbsdk-next';

// Services
import CacheService from '../../services/cache';
import { newRelicLog } from '../../services/new-relic';
import { getAppsFlyerProps } from '../../services/appsflyer';
import {
  collectIdentifiers,
  cacheIdentifiers,
  processAdvertisingIdentifiers,
  AdvertisingIdentifiers,
} from '../../services/advertising-identifiers';

// Utils
import { getAdId } from '../../utils/analytics';

jest.mock('react-native', () => ({
  Platform: {
    OS: 'ios',
    select: jest.fn((obj) => obj.ios || obj.default),
    Version: 25,
  },
}));

const mockGetAppInstanceId = jest.fn();
jest.mock('@react-native-firebase/analytics', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    getAppInstanceId: mockGetAppInstanceId,
  })),
}));

jest.mock('@react-native-firebase/messaging', () => ({
  firebase: {
    messaging: jest.fn(() => ({
      // Mock messaging methods if needed
    })),
  },
}));

jest.mock('@react-native-firebase/app', () => ({
  firebase: {
    app: jest.fn(),
  },
}));

jest.mock('react-native-fbsdk-next', () => ({
  AppEventsLogger: {
    getAnonymousID: jest.fn(),
  },
}));

jest.mock('react-native-tracking-transparency', () => ({
  getTrackingStatus: jest.fn(),
  requestTrackingPermission: jest.fn(),
}));

jest.mock('react-native-appsflyer', () => ({
  __esModule: true,
  default: {
    initSdk: jest.fn(),
    getAppsFlyerUID: jest.fn(),
  },
}));

jest.mock('react-native-toast-message', () => ({
  __esModule: true,
  default: {
    show: jest.fn(),
    hide: jest.fn(),
  },
}));

jest.mock('styled-components/native', () => ({
  __esModule: true,
  default: {
    View: 'View',
    Text: 'Text',
  },
}));

jest.mock('../../services/cache');
jest.mock('../../services/appsflyer', () => ({
  getAppsFlyerProps: jest.fn(),
}));
jest.mock('../../utils/analytics');

// Mock new-relic before importing anything that uses it
jest.mock('../../services/new-relic', () => ({
  newRelicLog: jest.fn(),
}));

// Mock process-error-message util
jest.mock('../../utils/process-error-message', () => ({
  processErrorMessage: jest.fn((error) => String(error)),
}));

const mockCacheService = CacheService as jest.Mocked<typeof CacheService>;
const mockNewRelicLog = newRelicLog as jest.MockedFunction<typeof newRelicLog>;
const mockGetAppsFlyerProps = getAppsFlyerProps as jest.MockedFunction<typeof getAppsFlyerProps>;
const mockGetAdId = getAdId as jest.MockedFunction<typeof getAdId>;
const mockAppEventsLogger = AppEventsLogger as jest.Mocked<typeof AppEventsLogger>;

describe('AdvertisingIdentifiers Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset Platform.OS to iOS for each test
    (Platform as any).OS = 'ios';
  });

  describe('collectIdentifiers', () => {
    it('should collect all available identifiers successfully', async () => {
      // Mock all successful responses
      const mockFirebaseId = 'firebase-123';
      const mockAppsFlyerProps = { appsflyer_sdk_uuid: 'appsflyer-123' };
      const mockAdId = 'adid-123';
      const mockFacebookAnonId = 'facebook-123';

      mockGetAppInstanceId.mockResolvedValue(mockFirebaseId);
      mockGetAppsFlyerProps.mockResolvedValue(mockAppsFlyerProps);
      mockGetAdId.mockResolvedValue(mockAdId);
      mockAppEventsLogger.getAnonymousID.mockResolvedValue(mockFacebookAnonId);

      const result = await collectIdentifiers();

      expect(result).toEqual({
        firebase_app_instance_id: mockFirebaseId,
        appsflyer_id: mockAppsFlyerProps.appsflyer_sdk_uuid,
        idfa: mockAdId, // iOS platform
        facebook_anon_id: mockFacebookAnonId,
      });
    });

    it('should handle Firebase Analytics errors gracefully', async () => {
      const firebaseError = new Error('Firebase error');
      mockGetAppInstanceId.mockRejectedValue(firebaseError);
      mockGetAppsFlyerProps.mockResolvedValue({});
      mockGetAdId.mockResolvedValue(null);
      mockAppEventsLogger.getAnonymousID.mockResolvedValue(null);

      const result = await collectIdentifiers();

      expect(result).toEqual({});
      expect(mockNewRelicLog).toHaveBeenCalledWith({
        eventName: 'advertising_id_error',
        message: 'Failed to get Firebase App Instance ID',
        error: expect.any(String),
        metadata: {},
      });
    });

    it('should handle AppsFlyer errors gracefully', async () => {
      const appsFlyerError = new Error('AppsFlyer error');
      mockGetAppInstanceId.mockResolvedValue(null);
      mockGetAppsFlyerProps.mockRejectedValue(appsFlyerError);
      mockGetAdId.mockResolvedValue(null);
      mockAppEventsLogger.getAnonymousID.mockResolvedValue(null);

      const result = await collectIdentifiers();

      expect(result).toEqual({});
      expect(mockNewRelicLog).toHaveBeenCalledWith({
        eventName: 'advertising_id_error',
        message: 'Failed to get AppsFlyer ID',
        error: expect.any(String),
        metadata: {},
      });
    });

    it('should handle Advertising ID errors gracefully', async () => {
      const adIdError = new Error('AdId error');
      mockGetAppInstanceId.mockResolvedValue(null);
      mockGetAppsFlyerProps.mockResolvedValue({});
      mockGetAdId.mockRejectedValue(adIdError);
      mockAppEventsLogger.getAnonymousID.mockResolvedValue(null);

      const result = await collectIdentifiers();

      expect(result).toEqual({});
      expect(mockNewRelicLog).toHaveBeenCalledWith({
        eventName: 'advertising_id_error',
        message: 'Failed to get Advertising ID',
        error: expect.any(String),
        metadata: {},
      });
    });

    it('should handle Facebook errors gracefully', async () => {
      const facebookError = new Error('Facebook error');
      mockGetAppInstanceId.mockResolvedValue(null);
      mockGetAppsFlyerProps.mockResolvedValue({});
      mockGetAdId.mockResolvedValue(null);
      mockAppEventsLogger.getAnonymousID.mockRejectedValue(facebookError);

      const result = await collectIdentifiers();

      expect(result).toEqual({});
      expect(mockNewRelicLog).toHaveBeenCalledWith({
        eventName: 'advertising_id_error',
        message: 'Failed to get Facebook Anonymous ID',
        error: expect.any(String),
        metadata: {},
      });
    });

    it('should filter out null/undefined values', async () => {
      mockGetAppInstanceId.mockResolvedValue('firebase-123');
      mockGetAppsFlyerProps.mockResolvedValue({ appsflyer_sdk_uuid: undefined });
      mockGetAdId.mockResolvedValue(null);
      mockAppEventsLogger.getAnonymousID.mockResolvedValue('');

      const result = await collectIdentifiers();

      expect(result).toEqual({
        firebase_app_instance_id: 'firebase-123',
        // Other identifiers should not be included
      });
    });
  });

  describe('cacheIdentifiers', () => {
    it('should cache identifiers successfully', async () => {
      const identifiers: AdvertisingIdentifiers = {
        firebase_app_instance_id: 'firebase-123',
        appsflyer_id: 'appsflyer-123',
      };

      mockCacheService.setValue.mockResolvedValue();

      await cacheIdentifiers(identifiers);

      expect(mockCacheService.setValue).toHaveBeenCalledWith('advertising_identifiers', identifiers);
    });

    it('should handle cache errors gracefully', async () => {
      const cacheError = new Error('Cache error');
      const identifiers: AdvertisingIdentifiers = {
        firebase_app_instance_id: 'firebase-123',
      };

      mockCacheService.setValue.mockRejectedValue(cacheError);

      await cacheIdentifiers(identifiers);

      expect(mockNewRelicLog).toHaveBeenCalledWith({
        eventName: 'advertising_identifiers_cache_set_error',
        message: 'Failed to cache advertising identifiers',
        error: cacheError,
      });
    });
  });

  describe('processAdvertisingIdentifiers', () => {
    beforeEach(() => {
      // Mock console.log to avoid test output noise
      jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
      (console.log as jest.Mock).mockRestore();
    });

    it('should return undefined when no identifiers have changed', async () => {
      const cachedIdentifiers: AdvertisingIdentifiers = {
        firebase_app_instance_id: 'firebase-123',
        appsflyer_id: 'appsflyer-123',
      };

      // Mock cache to return existing identifiers
      mockCacheService.getValue.mockResolvedValue(cachedIdentifiers);

      // Mock collect to return same identifiers
      mockGetAppInstanceId.mockResolvedValue('firebase-123');
      mockGetAppsFlyerProps.mockResolvedValue({ appsflyer_sdk_uuid: 'appsflyer-123' });
      mockGetAdId.mockResolvedValue(null);
      mockAppEventsLogger.getAnonymousID.mockResolvedValue(null);

      const result = await processAdvertisingIdentifiers();

      expect(result).toBeUndefined();
    });

    it('should return filtered identifiers when changes are detected', async () => {
      const cachedIdentifiers: AdvertisingIdentifiers = {
        firebase_app_instance_id: 'firebase-123',
      };

      // Mock cache to return old identifiers
      mockCacheService.getValue.mockResolvedValue(cachedIdentifiers);

      // Mock collect to return new identifiers
      mockGetAppInstanceId.mockResolvedValue('firebase-123');
      mockGetAppsFlyerProps.mockResolvedValue({ appsflyer_sdk_uuid: 'appsflyer-456' });
      mockGetAdId.mockResolvedValue(null);
      mockAppEventsLogger.getAnonymousID.mockResolvedValue(null);

      const result = await processAdvertisingIdentifiers();

      expect(result).toEqual({
        firebase_app_instance_id: 'firebase-123',
        appsflyer_id: 'appsflyer-456',
      });
    });

    it('should return identifiers when no cached identifiers exist', async () => {
      // Mock cache to return null (no cached identifiers)
      mockCacheService.getValue.mockResolvedValue(null);

      // Mock collect to return new identifiers
      mockGetAppInstanceId.mockResolvedValue('firebase-123');
      mockGetAppsFlyerProps.mockResolvedValue({ appsflyer_sdk_uuid: 'appsflyer-123' });
      mockGetAdId.mockResolvedValue('adid-123');
      mockAppEventsLogger.getAnonymousID.mockResolvedValue(null);

      const result = await processAdvertisingIdentifiers();

      expect(result).toEqual({
        firebase_app_instance_id: 'firebase-123',
        appsflyer_id: 'appsflyer-123',
        idfa: 'adid-123',
      });
    });

    it('should filter out empty string values', async () => {
      mockCacheService.getValue.mockResolvedValue(null);

      // Mock collect to return identifiers with empty values
      mockGetAppInstanceId.mockResolvedValue('firebase-123');
      mockGetAppsFlyerProps.mockResolvedValue({ appsflyer_sdk_uuid: '' }); // Empty string
      mockGetAdId.mockResolvedValue('   '); // Whitespace only
      mockAppEventsLogger.getAnonymousID.mockResolvedValue('facebook-123');

      const result = await processAdvertisingIdentifiers();

      expect(result).toEqual({
        firebase_app_instance_id: 'firebase-123',
        facebook_anon_id: 'facebook-123',
        // appsflyer_id and idfa should be filtered out
      });
    });

    it('should handle cache retrieval errors gracefully', async () => {
      const cacheError = new Error('Cache error');
      mockCacheService.getValue.mockRejectedValue(cacheError);

      // Mock collect to return identifiers
      mockGetAppInstanceId.mockResolvedValue('firebase-123');
      mockGetAppsFlyerProps.mockResolvedValue({});
      mockGetAdId.mockResolvedValue(null);
      mockAppEventsLogger.getAnonymousID.mockResolvedValue(null);

      const result = await processAdvertisingIdentifiers();

      // Should handle cache error and still process new identifiers
      expect(result).toEqual({
        firebase_app_instance_id: 'firebase-123',
      });

      expect(mockNewRelicLog).toHaveBeenCalledWith({
        eventName: 'advertising_identifiers_cache_get_error',
        message: 'Failed to get cached advertising identifiers',
        error: cacheError,
      });
    });

    it('should handle collection errors gracefully', async () => {
      const collectionError = new Error('Collection error');
      mockCacheService.getValue.mockResolvedValue(null);

      // Mock collect to throw error
      mockGetAppInstanceId.mockRejectedValue(collectionError);
      mockGetAppsFlyerProps.mockRejectedValue(collectionError);
      mockGetAdId.mockRejectedValue(collectionError);
      mockAppEventsLogger.getAnonymousID.mockRejectedValue(collectionError);

      const result = await processAdvertisingIdentifiers();

      // Should return empty object because no valid identifiers are available after filtering
      expect(result).toEqual({});

      // Each individual collection error should be logged
      expect(mockNewRelicLog).toHaveBeenCalledTimes(4);
      expect(mockNewRelicLog).toHaveBeenCalledWith({
        eventName: 'advertising_id_error',
        message: 'Failed to get Firebase App Instance ID',
        error: expect.any(String),
        metadata: {},
      });
    });

    it('should merge cached and current identifiers correctly', async () => {
      const cachedIdentifiers: AdvertisingIdentifiers = {
        firebase_app_instance_id: 'firebase-123',
        facebook_fbclid: 'cached-fbclid',
      };

      // Mock cache to return cached identifiers
      mockCacheService.getValue.mockResolvedValue(cachedIdentifiers);

      // Mock collect to return new identifiers (without fbclid)
      mockGetAppInstanceId.mockResolvedValue('firebase-456'); // Changed
      mockGetAppsFlyerProps.mockResolvedValue({ appsflyer_sdk_uuid: 'appsflyer-new' });
      mockGetAdId.mockResolvedValue(null);
      mockAppEventsLogger.getAnonymousID.mockResolvedValue(null);

      const result = await processAdvertisingIdentifiers();

      // Should merge both cached and current identifiers
      expect(result).toEqual({
        firebase_app_instance_id: 'firebase-456', // Current takes precedence
        facebook_fbclid: 'cached-fbclid', // Preserved from cache
        appsflyer_id: 'appsflyer-new', // New identifier
      });
    });
  });
});
