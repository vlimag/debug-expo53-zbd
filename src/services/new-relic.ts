import { Platform } from 'react-native';

// Store
import { store } from '../store';

// Selectors
import { selectUser } from '../selectors/account';
import { selectSessionId, selectSessionIdError } from '../selectors/app';

// Utils
import { safeObjectStringify } from '../utils/string';
import { getVisitorData } from '../utils/get-visitor-data';

// Constants
import { CONFIG_ENV } from '../config/env';
import { PLATFORM_ANDROID } from '../constants/platform';

export enum NewRelicLogLevel {
  Info = 'info',
  Error = 'error',
  Warn = 'warn',
  Debug = 'debug',
}

export const newRelicLog = async <Extras extends Record<string, unknown> = Record<string, unknown>>({
  message,
  eventName = 'zbd_app_event',
  level = NewRelicLogLevel.Info,
  ...extras
}: {
  message?: string;
  eventName?: string;
  level?: NewRelicLogLevel;
} & Extras) => {
  try {
    const newRelicEndpoint = 'https://log-api.newrelic.com/log/v1';
    const apiKey = CONFIG_ENV.NEW_RELIC_API_KEY;

    const userData = selectUser(store.getState());
    const sessionId = selectSessionId(store.getState());
    const sessionIdError = selectSessionIdError(store.getState());
    const { visitorId } = await getVisitorData();
    const attachedData =
      typeof extras === 'string' ? extras : typeof extras === 'object' ? safeObjectStringify(extras, '') : '';

    const spreadedPayoad = typeof extras === 'object' ? extras : {};

    const reportedData = {
      timestamp: new Date().toISOString(),
      level,
      message: `${message || eventName}: ${attachedData}`,
      eventName,
      ...spreadedPayoad,
      user: {
        id: userData.id || 'not',
        username: userData.username,
        email: userData.email,
        sessionId,
        sessionIdError,
        visitorId,
      },
    };

    const body = {
      entity: {
        guid:
          Platform.OS === PLATFORM_ANDROID
            ? CONFIG_ENV.NEW_RELIC_ANDROID_ENTITY_KEY
            : CONFIG_ENV.NEW_RELIC_IOS_ENTITY_KEY,
      },
      ...reportedData,
    };

    __DEV__ && console.log(message, extras); // Keeping log on console

    !__DEV__ &&
      (await fetch(newRelicEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Insert-Key': apiKey,
        },
        body: JSON.stringify(body),
      }));
  } catch (error) {
    console.error('Error sending log to New Relic:', error);
  }
};
