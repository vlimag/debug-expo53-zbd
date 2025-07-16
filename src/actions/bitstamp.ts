import BigNumber from 'bignumber.js';
import {
  TOP_UP_BITSTAMP_ACCOUNT_REQUEST,
  TOP_UP_BITSTAMP_ACCOUNT_SUCCESS,
  TOP_UP_BITSTAMP_ACCOUNT_ERROR,
  FETCH_BITSTAMP_USER_REQUEST,
  FETCH_BITSTAMP_USER_SUCCESS,
  FETCH_BITSTAMP_USER_ERROR,
} from '../constants/actions';
import { BITSTAMP_TOP_UP_SUCCESS_ROUTE } from '../constants/routes';
import { TOUCH_ID_ERR_MSG } from '../constants/biometric';
import { postBTSTopUp, getOAuthUserInfo } from '../services/api';
import { navigate } from '../router/navigation-service';
import { logout } from './logout';
import { fetchRecentBitstampTxs } from './fetch-transactions';
import { authorizeAction } from '../utils/biometric';
import { TOAST_TYPES } from '../utils/toast';
import { alert } from '../utils/alert';
import type { Action, ThunkAction, Dispatch, GetState } from '../types/redux';
import type { ErrorType } from '../types/error';
import { btcToMsat } from '../utils/amounts';

const fetchBitstampUserError = (error: ErrorType): Action => ({
  type: FETCH_BITSTAMP_USER_ERROR,
  payload: {
    error,
  },
});

const fetchBitstampUserRequest = (): Action => ({
  type: FETCH_BITSTAMP_USER_REQUEST,
  payload: {},
});

const fetchBitstampUserSuccess = (data): Action => ({
  type: FETCH_BITSTAMP_USER_SUCCESS,
  payload: data,
});

export const fetchBitstampUser = (): ThunkAction => async (dispatch: Dispatch) => {
  dispatch(fetchBitstampUserRequest());

  try {
    const response = await getOAuthUserInfo();
    dispatch(fetchBitstampUserSuccess(response.data.data));
  } catch (err) {
    dispatch(fetchBitstampUserError(err));
    dispatch(
      logout({
        logoutMsg: 'You have been logged out. Please login again.',
        toastType: TOAST_TYPES.WARNING_NOTIFIER_TYPE,
      })
    );
  }

  return null;
};

const topUpBitstampAccountError = (error: ErrorType): Action => ({
  type: TOP_UP_BITSTAMP_ACCOUNT_ERROR,
  payload: {
    error,
  },
});

const topUpBitstampAccountRequest = (): Action => ({
  type: TOP_UP_BITSTAMP_ACCOUNT_REQUEST,
  payload: {},
});

const topUpBitstampAccountSuccess = (data): Action => ({
  type: TOP_UP_BITSTAMP_ACCOUNT_SUCCESS,
  payload: data,
});

export const topUpBitstampAccount =
  (amount: number): ThunkAction =>
  async (dispatch: Dispatch, getState: GetState) => {
    const {
      account: {
        data: { id, userWalletId },
      },
      bitstamp: { user },
    } = getState();
    const { success, error } = await authorizeAction(id, 'Authorize Bitstamp transfer');

    if (!success) {
      throw new Error(TOUCH_ID_ERR_MSG[error]);
    }

    dispatch(topUpBitstampAccountRequest());
    // Check if BTS user has enough sats to top up from on BTS side
    const btsUserBalance = user && user.btcAvailable;
    const notEnoughFunds = new BigNumber(amount).isGreaterThan(btcToMsat(user.btcAvailable));

    if (btsUserBalance && notEnoughFunds) {
      return alert({
        title: 'Not Enough Funds',
        description: 'You do not have enough Bitstamp funds to perform this top up.',
      });
    }

    try {
      const bitstampTopUp = await postBTSTopUp({
        userId: id,
        walletId: userWalletId,
        amount,
      });
      dispatch(topUpBitstampAccountSuccess(bitstampTopUp));
      const newBitstampUserData = bitstampTopUp.data.data.data;
      dispatch(fetchBitstampUserSuccess(newBitstampUserData));
      navigate(BITSTAMP_TOP_UP_SUCCESS_ROUTE);
    } catch (err) {
      dispatch(topUpBitstampAccountError(err));
    }

    dispatch(fetchRecentBitstampTxs());
    return null;
  };
