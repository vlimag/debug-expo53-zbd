import { createSelector } from 'reselect';

// Constants
import { DISCLOSURES_TEXT_MAP } from '../constants/compliance';
import { filterAuthDisclosures } from '../utils/compliance';

export const selectDisclosures = (state) => state.compliance.disclosures;
export const selectAuthDisclosures = createSelector(
  (state) => state.compliance?.disclosures,
  (disclosures) => filterAuthDisclosures(disclosures)
);

export const selectDisclosuresLastFetchTimestamp = (state) => state.compliance.disclosuresLastFetchTimestamp;

const selectDisclosureName = (_state: any, props: { id: number }) => props.id;

export const selectIsFetchingDisclosures = (state) => state.compliance.disclosuresIsFetching;

// Then create the memoized selector
export const selectDisclosureDetails = createSelector([selectDisclosures, selectDisclosureName], (disclosures, id) => {
  const disclosure = Array.isArray(disclosures) ? disclosures.find((d) => d.type_id === id) : undefined;

  return {
    id: disclosure?.id,
    checkboxText: DISCLOSURES_TEXT_MAP[id]?.checkboxText,
  };
});

// Statements
export const selectStatements = (state) => state.compliance.statements;
export const selectIsFetchingStatements = (state) => state.compliance.statementsIsFetching;
export const selectStatementsLastFetchTimestamp = (state) => state.compliance.statementsLastFetchTimestamp;
export const selectTermsError = (state) => state.compliance.errorCode;
export const selectHasDeclinedEuTerms = (state) => state.compliance.hasDeclinedEuTerms;
