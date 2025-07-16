import type { ErrorType } from '../types/error';

export const zebe = function zebe<T>(promise: Promise<T>): Promise<[ErrorType, null] | [null, T]> {
  return promise
    .then((result: T) => [null, result] as [null, T])
    .catch((err: ErrorType) => [err, null] as [ErrorType, null]);
};
