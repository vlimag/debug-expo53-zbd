import { useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';

// Constants
import { EU_TERMS_AND_CONDITIONS_ROUTE } from '../constants/routes';

// Selectors
import { selectOutstandingDisclosures } from '../selectors/account';

// Utils
import { navigate } from '../router/navigation-service';
import { getEuTermsDeclined } from '../utils/compliance';

export const useEuCompliance = () => {
  const outstandingDisclosures = useSelector(selectOutstandingDisclosures);

  const navigateToEuTerms = useCallback(async () => {
    const hasDeclined = await getEuTermsDeclined();
    if (!hasDeclined) navigate(EU_TERMS_AND_CONDITIONS_ROUTE);
  }, [outstandingDisclosures]);

  useEffect(() => {
    outstandingDisclosures.length && navigateToEuTerms();
  }, [outstandingDisclosures, navigateToEuTerms]);

  return {
    navigateToEuTerms,
  };
};
