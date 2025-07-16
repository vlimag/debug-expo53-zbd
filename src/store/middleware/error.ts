/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

// Actions
import { Middleware } from 'redux';

// Utils
import { alert } from '../../utils/alert';
import { toastError } from '../../utils/toast';
import { isNetworkError } from '../../utils/network-manager';
import { navigate } from '../../router/navigation-service';

// Services
import { isToggleEnabled } from '../../services/unleash';

// Constants
import { FORBIDDEN_ACCESS_ROUTE } from '../../constants/routes';
import {
  CREATE_INVOICE_ERROR,
  CREATE_VOUCHER_ERROR,
  DECODE_INVOICE_ERROR,
  FETCH_BTCUSD_ERROR,
  FETCH_USER_ERROR,
  FETCH_WALLET_ERROR,
  PATCH_USER_ERROR,
  PAY_INVOICE_ERROR,
  REDEEM_VOUCHER_ERROR,
  SIGN_UP_ERROR,
  LOGIN_ERROR,
  FETCH_BITSTAMP_USER_ERROR,
  TOP_UP_BITSTAMP_ACCOUNT_ERROR,
  FETCH_ALL_GAMES_ERROR,
  FETCH_FEATURED_GAMES_ERROR,
} from '../../constants/actions';
import { UNLEASH_MAINTENANCE_MODE } from '../../constants/unleash';

// Types
import { RootState } from '../../types/redux';

const NOAUTH_ERROR_ACTIONS = [SIGN_UP_ERROR, LOGIN_ERROR];
const AUTH_ERROR_ACTIONS = [
  CREATE_INVOICE_ERROR,
  CREATE_VOUCHER_ERROR,
  DECODE_INVOICE_ERROR,
  FETCH_BTCUSD_ERROR,
  FETCH_USER_ERROR,
  FETCH_WALLET_ERROR,
  PATCH_USER_ERROR,
  PAY_INVOICE_ERROR,
  REDEEM_VOUCHER_ERROR,
  FETCH_BITSTAMP_USER_ERROR,
  TOP_UP_BITSTAMP_ACCOUNT_ERROR,
  FETCH_FEATURED_GAMES_ERROR,
  FETCH_ALL_GAMES_ERROR,
];

const getFriendlyErrorMsg = (error: any) => {
  let title = 'Error';
  if (error && error.title && error.title === '') {
    title = error.title;
  }

  let errorMessage = error && (error.clientCustomToast || error.message || error.description);

  if (String(errorMessage).startsWith('Error: ')) {
    errorMessage = errorMessage.split('Error: ')[1];
  }

  if (
    errorMessage === 'JWT Expired. Sign in again.' ||
    String(errorMessage)?.toLowerCase().includes('token expired') ||
    errorMessage === "No credentials found for given 'sub'"
  ) {
    title = 'Log In';
    errorMessage = 'Your app has been updated. Please re-login to enjoy new features/fixes.';
  }

  if (errorMessage && typeof errorMessage === 'string') {
    if (errorMessage && errorMessage.includes('[object Object]')) {
      errorMessage = errorMessage.split('[object Object]')[0];
    }
  }

  const description = errorMessage && typeof errorMessage === 'string' ? errorMessage : 'Something went wrong.';
  return [title, description];
};

export const errorMiddleware: Middleware<{}, RootState> =
  (store) => (next) => async (action: { payload: any; type: string }) => {
    const {
      account: { data: accountData },
    } = store.getState();
    const errorActions = accountData?.id ? AUTH_ERROR_ACTIONS : NOAUTH_ERROR_ACTIONS;

    const error = action?.payload?.error;

    // Do not show toasts for network errors or for errors related to unsupported region
    if (isNetworkError(error) || (error && error.unsupportedRegion)) return next(action);

    if (action && errorActions.includes(action.type)) {
      const {
        payload: { error, actions, options, showErrorToast = true },
      } = action;

      const isMaintenanceModeEnabled = await isToggleEnabled(UNLEASH_MAINTENANCE_MODE);

      if (isMaintenanceModeEnabled && accountData?.id)
        return navigate(FORBIDDEN_ACCESS_ROUTE, {
          data: {
            title: 'Routine\nMaintenance',
            desc: 'We’re currently undergoing routine maintenance. We plan to be back online soon.',
            bottom: {
              desc: 'status.zebedee.io',
              uri: 'https://status.zebedee.io',
            },
          },
        });

      const [title, description] = getFriendlyErrorMsg(error);

      if (actions || options)
        alert({
          title,
          description,
          actions,
          options,
        });
      else if (showErrorToast) {
        !error.hideToast &&
          toastError(description, {
            route: error.route,
            method: error.method,
            code: error.code,
            message: error.message,
          });
      }

      return next(action);
    }

    return next(action);
  };
