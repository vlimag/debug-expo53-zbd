/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

// Constants
import {
  FETCH_DISCLOSURES_SUCCESS,
  FETCH_DISCLOSURES,
  FETCH_DISCLOSURES_ERROR,
  FETCH_STATEMENTS,
  FETCH_STATEMENTS_SUCCESS,
  FETCH_STATEMENTS_ERROR,
  SET_HAS_DECLINED_EU_TERMS,
} from '../constants/actions';

// Types
import type { Action } from '../types/redux';
import { ComplianceRootType } from '../types/compliance';

export const initialState: ComplianceRootType = {
  disclosures: undefined,
  disclosuresIsFetching: false,
  disclosuresFetchingError: false,
  disclosuresLastFetchTimestamp: undefined,
  statements: undefined,
  statementsIsFetching: false,
  statementsFetchingError: false,
  statementsLastFetchTimestamp: undefined,
  hasDeclinedEuTerms: false,
  errorCode: undefined,
};

export const complianceReducer = (state: Record<string, any> = initialState, action: Action): Record<string, any> => {
  switch (action.type) {
    case FETCH_DISCLOSURES:
      return { ...state, disclosuresIsFetching: action.payload, disclosuresFetchingError: false, errorCode: undefined };
    case FETCH_DISCLOSURES_SUCCESS:
      return {
        ...state,
        disclosures: action.payload.disclosures,
        disclosuresIsFetching: false,
        disclosuresFetchingError: false,
        disclosuresLastFetchTimestamp: new Date().getTime(),
      };
    case FETCH_DISCLOSURES_ERROR:
      return {
        ...state,
        disclosuresFetchingError: true,
        statementsIsFetching: false,
        errorCode: action.payload.error?.code || undefined,
      };
    case FETCH_STATEMENTS:
      return { ...state, statementsIsFetching: action.payload, statementsFetchingError: false };
    case FETCH_STATEMENTS_SUCCESS:
      return {
        ...state,
        statements: action.payload.statements,
        statementsIsFetching: false,
        statementsFetchingError: false,
        statementsLastFetchTimestamp: new Date().getTime(),
      };
    case FETCH_STATEMENTS_ERROR:
      return { ...state, statementsFetchingError: true, statementsIsFetching: false };
    case SET_HAS_DECLINED_EU_TERMS:
      return { ...state, hasDeclinedEuTerms: action.payload };
    default:
      return state;
  }
};
