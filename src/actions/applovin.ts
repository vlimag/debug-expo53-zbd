// Constants
import { APPLOVIN_ALLOWANCE_STATUS, APPLOVIN_ALLOWANCE_FETCHING, APPLOVIN_COUNT_INCREMENT } from '../constants/actions';
import { APPLOVING_CACHING_MINUTES } from '../constants/applovin';

// Services
import { getApplovinAllowed } from '../services/api';

// Selectors
import { selectApplovinCountry, selectApplovinLastFetchTimestamp } from '../selectors/applovin';

// Utils
import { zebe } from '../utils/zebe';

// Types
import type { Action, Dispatch, ThunkAction, GetState } from '../types/redux';

const applovinAllowanceStatus = (
  countryAllowed: boolean,
  payoutsToday?: number,
  payoutsTodayToIp?: number,
  payoutAmount?: number
): Action => ({
  type: APPLOVIN_ALLOWANCE_STATUS,
  payload: {
    countryAllowed,
    payoutsToday,
    payoutsTodayToIp,
    payoutAmount,
  },
});

const applovinAllowanceFetching = (value: boolean): Action => ({
  type: APPLOVIN_ALLOWANCE_FETCHING,
  payload: value,
});

export const applovinIncrementPayoutCount = (): Action => ({ type: APPLOVIN_COUNT_INCREMENT });

export const fetchApplovinZapAllowance: () => ThunkAction = () => async (dispatch: Dispatch, getState: GetState) => {
  const state = getState();
  const country = selectApplovinCountry(state);
  const lastFetch = selectApplovinLastFetchTimestamp(state);
  const now = new Date().getTime();
  const differenceMinutes = lastFetch ? Math.round((now - lastFetch) / 1000 / 60) : APPLOVING_CACHING_MINUTES;

  if (differenceMinutes < APPLOVING_CACHING_MINUTES) return; // 4h caching

  if (!country) {
    dispatch(applovinAllowanceStatus(false));
    return;
  }

  try {
    dispatch(applovinAllowanceFetching(true));
    const [error, result] = await zebe(getApplovinAllowed(country));

    if (error) {
      console.log('Failed to fetch applovin allowance', error);
      throw new Error(error?.message);
    }

    if (result?.data?.success) {
      const { count, ipCount, payout_amount } = result.data.data;
      dispatch(applovinAllowanceStatus(true, count, ipCount, payout_amount));
    } else {
      dispatch(applovinAllowanceStatus(false));
    }

    dispatch(applovinAllowanceFetching(false));
  } catch (err) {
    dispatch(applovinAllowanceFetching(false));
    dispatch(applovinAllowanceStatus(false));
  }
};
