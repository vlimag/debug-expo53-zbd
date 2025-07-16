import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';
import { safeObjectStringify } from './string';

export const withErrorLogging = <T>(fn: (...args: any[]) => T | Promise<T>, fnName = '') => {
  return async function withErrorLoggingInner(...args: any[]) {
    try {
      return await fn?.(...args);
    } catch (error) {
      newRelicLog({
        message: `Error on ${fnName}`,
        eventName: 'app_function_error',
        level: NewRelicLogLevel.Error,
        error,
        functionName: fnName,
        errorDetails: safeObjectStringify(error),
      });
      __DEV__ &&
        console.error(`Function call resulted in an error: ${fnName}`, {
          functionName: fnName,
          arguments: args,
          error,
        });
      throw error;
    }
  };
};
