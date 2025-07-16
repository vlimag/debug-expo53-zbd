// Constants
import { DEC_NUMBER_OF_ERRORS, INC_NUMBER_OF_ERRORS, SET_HAS_INTERNET } from '../constants/actions';

// Types
import { Action } from '../types/redux';

export const networkUpdateInternetStatus = (success: boolean): Action => ({
  type: SET_HAS_INTERNET,
  payload: {
    hasInternet: success,
  },
});

export const networkUpdateNumberOfErrors = (success: boolean, reset?: boolean): Action => ({
  type: success ? DEC_NUMBER_OF_ERRORS : INC_NUMBER_OF_ERRORS,
  payload: {
    reset,
  },
});
