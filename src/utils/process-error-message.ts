import { AxiosError } from 'axios';

// Utils
import { toastError } from './toast';
import { navigate } from '../router/navigation-service';

// Constants
import { UNSUPPORTED_REGION_HTML } from '../constants/api';
import { FORBIDDEN_REGION } from '../constants/auth';
import {
  ACCOUNT_SUSPENDED_ROUTE,
  BAD_CONNECTION_ROUTE,
  FORBIDDEN_REGION_ROUTE,
  TERMS_AND_CONDITIONS_ROUTE,
} from '../constants/routes';
import { CANNOT_SERVE_USERS_IN_YOUR_REGION } from '../constants/messages';

// Services
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';

// Types
import { BlockedErrorCodes } from '../types/error';

class ZBDError extends Error {
  unsupportedRegion?: boolean;
  hideToast?: boolean;
  errorCode?: string;
  clientRoute?: string;

  constructor(
    message: string,
    params: { unsupportedRegion?: boolean; hideToast?: boolean; errorCode?: string; clientRoute?: string }
  ) {
    super(message);
    this.unsupportedRegion = params.unsupportedRegion;
    this.hideToast = params.hideToast;
    this.errorCode = params.errorCode;
    this.clientRoute = params.clientRoute;
  }
}

const isUnsupportedRegionError = (
  error: AxiosError
): {
  unsupportedRegion: boolean;
  message: string;
  region: string | null;
} => {
  // Check if unsupported region error
  let unsupportedRegion = false;
  let errorMessageToReturn = CANNOT_SERVE_USERS_IN_YOUR_REGION;
  let regionToReturn: string | null = null;

  // @ts-ignore
  const errorMessage = error.response?.data?.message;

  // try to get region from platform
  if (typeof errorMessage === 'string' && errorMessage.includes('IP address within not-allowed region::')) {
    unsupportedRegion = true;
    const errMessageSplit = error.message.split('::');
    const hasRegion = Array.isArray(errMessageSplit) && errMessageSplit.length > 1 && errMessageSplit[1];

    regionToReturn = hasRegion;

    if (hasRegion) {
      errorMessageToReturn = `Unfortunately we cannot serve users in ${hasRegion}. Contact support to learn more.`;
    }
  }

  unsupportedRegion = unsupportedRegion
    ? unsupportedRegion
    : (typeof error.response.data === 'string' && error.response.data.includes(UNSUPPORTED_REGION_HTML)) ||
      (typeof errorMessage === 'string' && errorMessage.includes(FORBIDDEN_REGION));

  return { unsupportedRegion, message: errorMessageToReturn, region: regionToReturn };
};

const isUserBlocked = ({
  error,
}: {
  error: AxiosError;
}): {
  isBlocked: boolean;
  route?: string;
  shouldNavigate?: boolean;
} => {
  // @ts-ignore
  const errorCode = error.response?.data?.errorCode;

  if (errorCode === BlockedErrorCodes.BlockedGeneral || errorCode === BlockedErrorCodes.Suspended) {
    return {
      isBlocked: true,
      route: ACCOUNT_SUSPENDED_ROUTE,
      shouldNavigate: true,
    };
  }

  if (errorCode === BlockedErrorCodes.BadConnection) {
    return {
      isBlocked: true,
      route: BAD_CONNECTION_ROUTE,
      shouldNavigate: true,
    };
  }

  if (errorCode === BlockedErrorCodes.BlockedByDisclosures) {
    return {
      isBlocked: true,
      route: TERMS_AND_CONDITIONS_ROUTE,
    };
  }

  return { isBlocked: false };
};

export type ProcessErrorMessageType = AxiosError & {
  response: {
    data: {
      errorCode?: string;
      message?: string;
    };
  };
};

export const processErrorMessage = (error: ProcessErrorMessageType) => {
  try {
    const { isBlocked, route, shouldNavigate } = isUserBlocked({ error });

    if (isBlocked && route) {
      const { message, errorCode } = error.response?.data || {};
      shouldNavigate && navigate(route);
      return new ZBDError(message, {
        hideToast: true,
        errorCode,
        clientRoute: route,
      });
    }

    const { unsupportedRegion, message, region } = isUnsupportedRegionError(error);
    if (unsupportedRegion) {
      navigate(FORBIDDEN_REGION_ROUTE, { region });
      toastError(message);
      return new ZBDError(message, { unsupportedRegion: true });
    }
  } catch (err) {
    newRelicLog({
      eventName: 'app_proccess_error_msg',
      message: 'Failed in processErrorMessage(): ',
      level: NewRelicLogLevel.Error,
      error: err,
    });
  }

  return error;
};
