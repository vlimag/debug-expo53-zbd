// Constants
import {
  FETCH_DISCLOSURES_SUCCESS,
  FETCH_DISCLOSURES,
  FETCH_DISCLOSURES_ERROR,
  FETCH_STATEMENTS_ERROR,
  FETCH_STATEMENTS,
  FETCH_STATEMENTS_SUCCESS,
  SET_HAS_DECLINED_EU_TERMS,
} from '../constants/actions';
import { STATEMENTS_UPDATE_MINUTES } from '../constants/compliance';
import { EU_WELCOME_CAROUSEL_ROUTE, HOME_ROUTE } from '../constants/routes';

// Services
import { getDisclosures, getStatements, postDisclosureAgreements } from '../services/api';
import { newRelicLog } from '../services/new-relic';

// Selectors
import { selectStatementsLastFetchTimestamp } from '../selectors/compliance';
import { selectAccountJurisdictionId } from '../selectors/account';

// Utils
import { zebe } from '../utils/zebe';
import { navigate } from '../router/navigation-service';
import { removeEuTermsDeclined } from '../utils/compliance';
import { getErrorMessage } from '../utils/error-handler';
import { toastError } from '../utils/toast';

// Actions
import { fetchWallet } from './fetch-wallet';
import { fetchUser } from './user';

// Types
import type { Action, Dispatch, GetState, ThunkAction } from '../types/redux';
import { DisclosureType, StatementType, UserJurisdiction } from '../types/compliance';

const disclosuresFetchingSuccess = ({ disclosures }: { disclosures: DisclosureType[] }): Action => ({
  type: FETCH_DISCLOSURES_SUCCESS,
  payload: { disclosures },
});

const disclosuresFetching = (value: boolean) => ({
  type: FETCH_DISCLOSURES,
  payload: value,
});

const disclosuresFetchingError = (error?: { code?: string | number; message?: string }) => ({
  type: FETCH_DISCLOSURES_ERROR,
  payload: { error },
});

export const fetchDisclosures: () => ThunkAction = () => async (dispatch: Dispatch) => {
  try {
    dispatch(disclosuresFetching(true));
    const [error, result] = await zebe(getDisclosures());

    if (error) {
      dispatch(disclosuresFetchingError(error));
    }
    if (result?.data?.success) {
      dispatch(disclosuresFetchingSuccess({ disclosures: result.data.data }));
    } else {
      dispatch(disclosuresFetchingSuccess({ disclosures: [] }));
    }
  } catch (err) {
    dispatch(disclosuresFetchingError());
  }
};

// Statements

const statementsFetchingSuccess = ({ statements }: { statements: StatementType[] }): Action => ({
  type: FETCH_STATEMENTS_SUCCESS,
  payload: { statements },
});

const statementsFetching = (value: boolean) => ({
  type: FETCH_STATEMENTS,
  payload: value,
});

const statementsFetchingError = () => ({
  type: FETCH_STATEMENTS_ERROR,
});

export const fetchStatements: () => ThunkAction = () => async (dispatch: Dispatch, getState: GetState) => {
  const state = getState();
  const lastFetch = selectStatementsLastFetchTimestamp(state);
  const now = new Date().getTime();
  const differenceMinutes = lastFetch ? Math.round((now - lastFetch) / 1000 / 60) : STATEMENTS_UPDATE_MINUTES;

  if (differenceMinutes < STATEMENTS_UPDATE_MINUTES) return;
  try {
    dispatch(statementsFetching(true));
    const [error, result] = await zebe(getStatements());
    if (error) throw new Error(error?.message);
    if (result?.data?.success) {
      dispatch(statementsFetchingSuccess({ statements: result.data.data?.statements }));
    } else {
      dispatch(statementsFetchingSuccess({ statements: [] }));
    }
  } catch (err) {
    dispatch(statementsFetchingError());
  }
};

export const submitDisclosureAgreements: (data: { disclosureIds: number[] }) => ThunkAction =
  (data) => async (dispatch: Dispatch, getState: GetState) => {
    const [error, result] = await zebe(postDisclosureAgreements({ disclosure_ids: data?.disclosureIds }));

    if (error) {
      console.log('Error submitting disclosure agreements:', error);
      newRelicLog({
        eventName: 'app_submit_disclosure_agreements_error',
        message: 'Failed to submit disclosure agreements',
        error: getErrorMessage({ error }),
        data: { disclosureIds: data?.disclosureIds },
      });
      toastError('Oops! Something went wrong. Please try again later.');
    }

    const userJurisdictionId = selectAccountJurisdictionId(getState());
    if (result) {
      // Keep order on FetchUser and FetchWallet
      await dispatch(fetchUser());
      await dispatch(fetchWallet());
      dispatch(setHasDeclinedEuTerms({ hasDeclined: false }));
      removeEuTermsDeclined();
      if (userJurisdictionId === UserJurisdiction.EU || userJurisdictionId === UserJurisdiction.PENDING_EU) {
        navigate(EU_WELCOME_CAROUSEL_ROUTE);
      } else {
        navigate(HOME_ROUTE);
      }
      return { success: true };
    }
  };

export const setHasDeclinedEuTerms = ({ hasDeclined }: { hasDeclined: boolean }): Action => ({
  type: SET_HAS_DECLINED_EU_TERMS,
  payload: hasDeclined,
});
