import { useSelector } from 'react-redux';
import { getSurveys } from 'bitlabs';
import { useQuery } from 'react-query';

// Selectors
import { selectAccount } from '../../selectors/account';

// Constants
import { CONFIG_ENV } from '../../config/env';
import { BITLABS_SURVEY_QUERY } from '../../constants/queries';

export const useSurveys = () => {
  const account = useSelector(selectAccount);

  const convertSurveys = (surveys) => {
    if (!surveys?.length) return [];
    // Remove weird less than 1 sat reward surveys when VPN is on
    const filteredSurveys = surveys.filter((survey) => parseInt(survey.value) >= 1);
    return filteredSurveys.slice(0, 3);
  };

  const handleSurveys = () => {
    return new Promise((resolve) => {
      getSurveys(
        CONFIG_ENV.BITLABS_API_TOKEN,
        account?.data?.id,
        (surveys) => {
          const converted = convertSurveys(surveys);
          resolve(converted);
        },
        (error) => {
          console.log({
            error,
          });
        }
      );
    });
  };

  const { data } = useQuery({
    queryKey: [BITLABS_SURVEY_QUERY],
    queryFn: handleSurveys,
    retry: false,
  });
  return data;
};
