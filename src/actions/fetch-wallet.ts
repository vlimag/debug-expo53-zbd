/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

// Constants
import { FETCH_WALLET_ERROR, FETCH_WALLET_REQUEST, FETCH_WALLET_SUCCESS } from '../constants/actions';
import { LogoutReasons } from '../constants/analytics';
import { SIGNOUT_REASONS } from '../constants/auth';

// Services
import { getWallet } from '../services/api';

// Utils
import * as Mixpanel from '../analytics/mixpanel/service';
import { logoutUnauthorized } from '../utils/api';
import { toastError } from '../utils/toast';
import { zebe } from '../utils/zebe';

// Actions
import { logout } from './logout';

// Types
import type { Action, Dispatch, ThunkAction } from '../types/redux';
import type { ErrorType } from '../types/error';
import type { WalletType } from '../types/wallet/wallet';

const fetchWalletError = (error: ErrorType): Action => ({
  type: FETCH_WALLET_ERROR,
  payload: {
    error,
  },
});

const fetchWalletRequest = (): Action => ({
  type: FETCH_WALLET_REQUEST,
  payload: {},
});

const fetchWalletSuccess = (data: WalletType): Action => ({
  type: FETCH_WALLET_SUCCESS,
  payload: data,
});

export const fetchWallet = (): ThunkAction => async (dispatch: Dispatch) => {
  try {
    dispatch(fetchWalletRequest());
    const [err, result] = await zebe(getWallet());
    if (err) {
      // handling logout error here instead of error middleware
      // to avoid dependency cycle
      if (logoutUnauthorized(err)) {
        const toastMessage = SIGNOUT_REASONS[err.code] || 'Session expired. Logged out.';
        toastError(toastMessage, err);
        return dispatch(
          logout({
            hideToast: true,
            signOutReason: err.code === 401 ? LogoutReasons.JwtExpired : LogoutReasons.UnsupportedRegion,
          })
        );
      }
      dispatch(fetchWalletError(err));
      return;
    }

    if (result) {
      const { data } = result;
      dispatch(fetchWalletSuccess({ ...data.data }));

      // Updating mixpanel props
      const mixpanelProps: {
        latest_wallet_balance?: number;
        wallet_status?: string;
      } = {
        wallet_status: data.data.status,
      };
      if (data.data?.balance) mixpanelProps.latest_wallet_balance = data.data.balance;
      Mixpanel.setProfileProps(mixpanelProps);
      Mixpanel.registerSuperProp('wallet_status', data.data.status || 'not_set');
      // Ending mixpanel props update

      return data.data;
    }
  } catch (err) {
    console.log('Error on fetchWallet:', err);
  }
};
