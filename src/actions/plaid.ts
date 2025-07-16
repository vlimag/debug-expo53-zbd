// Constants
import { PLAID_ACCOUNTS_FETCHING, PLAID_ACCOUNTS_SET } from '../constants/actions';

// Services
import { getPlaidAccounts } from '../services/api';

// Utils
import { zebe } from '../utils/zebe';

// Types
import type { Action, Dispatch, ThunkAction } from '../types/redux';

const setPlaidAccounts = ({ data }: { data: any }): Action => ({
  type: PLAID_ACCOUNTS_SET,
  payload: data,
});

const plaidAccountsIsFetching = (value: boolean) => ({
  type: PLAID_ACCOUNTS_FETCHING,
  payload: value,
});

export const fetchPlaidLinkedAccounts: () => ThunkAction = () => async (dispatch: Dispatch) => {
  try {
    dispatch(plaidAccountsIsFetching(true));
    const [error, result] = await zebe(getPlaidAccounts());
    if (error) throw new Error(error?.message);
    if (result?.data?.success) {
      dispatch(setPlaidAccounts({ data: result.data.data }));
    } else {
      dispatch(setPlaidAccounts({ data: null }));
    }
  } catch (err) {
    dispatch(setPlaidAccounts({ data: null }));
  }
};
