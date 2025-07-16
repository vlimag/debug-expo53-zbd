import AsyncStorage from '@react-native-async-storage/async-storage';

type CacheValue<T> = {
  timestamp: number;
  value: T;
  // metadata is an optional field that can be used
  // to store additional information about the cached
  // and invalidate it when needed. eg when user changes
  // their preferences, like 'country', for example
  metadata?: {
    [key: string]: any;
  };
};

class CacheService {
  private static userId: string | null = null;

  static setUserId(userId: string): void {
    this.userId = userId;
  }

  static getUserId(): string | null {
    return this.userId;
  }

  static async setValue<T>(key: string, value: T, metadata?: CacheValue<T>['metadata']): Promise<void> {
    if (this.userId) {
      const cacheKey = `${this.userId}_${key}`;
      const cacheValue: CacheValue<T> = {
        timestamp: Date.now(),
        value,
        metadata,
      };
      try {
        const jsonValue = JSON.stringify(cacheValue);
        await AsyncStorage.setItem(cacheKey, jsonValue);
      } catch (e) {
        console.error('Failed to store data in AsyncStorage', e);
      }
    }
  }

  static async setValueNoAuth<T>(key: string, value: T, metadata?: CacheValue<T>['metadata']): Promise<void> {
    const cacheValue: CacheValue<T> = {
      timestamp: Date.now(),
      value,
      metadata,
    };
    try {
      const jsonValue = JSON.stringify(cacheValue);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (e) {
      console.error('Failed to store data in AsyncStorage', e);
    }
  }

  static async getValue<T>(
    key: string,
    checkMetadata: { country?: string; version?: string; id?: string } = {}
  ): Promise<T | null> {
    if (this.userId) {
      const cacheKey = `${this.userId}_${key}`;
      try {
        const jsonValue = await AsyncStorage.getItem(cacheKey);
        if (jsonValue != null) {
          const cacheValue: CacheValue<T> = JSON.parse(jsonValue);
          if (cacheValue.metadata) {
            const isMetadataValid = Object.keys(checkMetadata).every((key) => {
              return cacheValue.metadata && cacheValue.metadata[key] === checkMetadata[key];
            });
            if (!isMetadataValid) return null; // Metadata does not match, cache is invalid
          }
          return cacheValue.value;
        }
        return null;
      } catch (e) {
        console.error('Failed to retrieve data from AsyncStorage', e);
        return null;
      }
    }
  }

  static async getValueNoAuth<T>(
    key: string,
    checkMetadata: { country?: string; version?: string } = {}
  ): Promise<T | null> {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      if (jsonValue != null) {
        const cacheValue: CacheValue<T> = JSON.parse(jsonValue);
        if (cacheValue.metadata) {
          const isMetadataValid = Object.keys(checkMetadata).every((key) => {
            return cacheValue.metadata && cacheValue.metadata[key] === checkMetadata[key];
          });
          if (!isMetadataValid) return null; // Metadata does not match, cache is invalid
        }
        return cacheValue.value;
      }
      return null;
    } catch (e) {
      console.error('Failed to retrieve data from AsyncStorage', e);
      return null;
    }
  }

  static async getValueIfNotExpired(key: string, expirationSeconds: number): Promise<boolean> {
    if (this.userId) {
      const cacheKey = `${this.userId}_${key}`;
      try {
        const jsonValue = await AsyncStorage.getItem(cacheKey);
        if (jsonValue != null) {
          const cacheValue: CacheValue<any> = JSON.parse(jsonValue);
          const expired = Date.now() - cacheValue.timestamp > expirationSeconds * 1000;
          if (!expired) return cacheValue.value;
          return undefined;
        }
        return undefined;
      } catch (e) {
        console.error('Failed to check age of data in AsyncStorage', e);
        return undefined;
      }
    }
    return undefined;
  }

  static async isOlderThanDays(key: string, days: number): Promise<boolean> {
    if (this.userId) {
      const cacheKey = `${this.userId}_${key}`;
      try {
        const jsonValue = await AsyncStorage.getItem(cacheKey);
        if (jsonValue != null) {
          const cacheValue: CacheValue<any> = JSON.parse(jsonValue);
          const daysInMilliseconds = days * 24 * 60 * 60 * 1000;
          return Date.now() - cacheValue.timestamp > daysInMilliseconds;
        }
        return true;
      } catch (e) {
        console.error('Failed to check age of data in AsyncStorage', e);
        return true;
      }
    }
  }

  static async isOlderThanHours(key: string, hours: number): Promise<boolean> {
    if (this.userId) {
      const cacheKey = `${this.userId}_${key}`;
      try {
        const jsonValue = await AsyncStorage.getItem(cacheKey);
        if (jsonValue != null) {
          const cacheValue: CacheValue<any> = JSON.parse(jsonValue);
          const hoursInMilliseconds = hours * 60 * 60 * 1000;
          return Date.now() - cacheValue.timestamp > hoursInMilliseconds;
        }
        return true;
      } catch (e) {
        console.error('Failed to check age of data in AsyncStorage', e);
        return true;
      }
    }
  }

  static async isOlderThanMinutes(key: string, minutes: number): Promise<boolean> {
    if (this.userId) {
      const cacheKey = `${this.userId}_${key}`;
      try {
        const jsonValue = await AsyncStorage.getItem(cacheKey);
        if (jsonValue != null) {
          const cacheValue: CacheValue<any> = JSON.parse(jsonValue);
          const minutesInMilliseconds = minutes * 60 * 1000;
          return Date.now() - cacheValue.timestamp > minutesInMilliseconds;
        }
        return true;
      } catch (e) {
        console.error('Failed to check age of data in AsyncStorage', e);
        return true;
      }
    }
  }

  static async isOlderThanToday(key: string): Promise<boolean> {
    if (this.userId) {
      const cacheKey = `${this.userId}_${key}`;
      try {
        const jsonValue = await AsyncStorage.getItem(cacheKey);
        if (jsonValue != null) {
          const cacheValue: CacheValue<any> = JSON.parse(jsonValue);
          const cachedDate = new Date(cacheValue.timestamp);
          const today = new Date();
          cachedDate.setHours(0, 0, 0, 0);
          today.setHours(0, 0, 0, 0);
          return cachedDate < today;
        }
        return true; // Considering old data when there is no record
      } catch (e) {
        console.error('Failed to check if data is older than today in AsyncStorage', e);
        return true;
      }
    }
  }

  static async clearCacheForUser(): Promise<void> {
    if (this.userId) {
      // Clear only the current user's data
      try {
        const keys = await AsyncStorage.getAllKeys();
        const userKeys = keys.filter((key) => key.startsWith(`${this.userId}_`));
        await AsyncStorage.multiRemove(userKeys);
      } catch (e) {
        console.error('Failed to clear user-specific cache', e);
      }
    }
  }

  static async invalidateCache(key: string): Promise<void> {
    if (this.userId) {
      const cacheKey = `${this.userId}_${key}`;
      try {
        await AsyncStorage.removeItem(cacheKey);
      } catch (e) {
        console.error('Failed to remove data from AsyncStorage for key', cacheKey, e);
      }
    }
  }
}

export default CacheService;
