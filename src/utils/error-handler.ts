import * as Sentry from '@sentry/react-native';
import { store } from '../store';
import { SET_ERROR } from '../constants/actions';
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';
import { trackCrashReason } from '../analytics/mixpanel/events';
import { isProd } from '../config/env';

export const errorHandler = (e: string | Error, isFatal?: boolean, typeError?: boolean) => {
  if (isFatal || typeError) {
    Sentry.captureException(e);
    // Report to mixpanel only in prod
    !__DEV__ &&
      isProd &&
      trackCrashReason({
        level: 'Fatal error',
        error: String(e),
      });
    newRelicLog({
      message: 'Fatal error',
      eventName: 'app_fatal_error',
      level: NewRelicLogLevel.Error,
      error: e,
      isFatal,
      typeError,
    });
    __DEV__ && console.log(String(e));
    store.dispatch({ type: SET_ERROR, payload: e });
  } else __DEV__ && console.log(String(e));
};

export const getErrorMessage = ({ error }: { error: unknown }) => {
  if (error instanceof Error || (typeof error === 'object' && error !== null && 'message' in error))
    return String(error.message);
  return String(error || 'Unknown error');
};
