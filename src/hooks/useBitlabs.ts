import { getSurveys } from 'bitlabs';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { useEffect, useState } from 'react';

// Selectors
import { selectAccountUserId } from '../selectors/account';

// Constants
import { CONFIG_ENV } from '../config/env';

// Refactor to use use-query and stop calling this synchronously from different components
export const useBitlabs = () => {
  const [offers, setOffers] = useState(null);
  const [surveys, setSurveys] = useState(null);
  const [loading, setLoading] = useState(false);
  const userId = useSelector(selectAccountUserId);

  useEffect(() => {
    fetch();
  }, []);

  const fetch = async () => {
    setLoading(true);
    const options = {
      method: 'GET',
      headers: {
        accept: 'application/json',
        'X-Api-Token': CONFIG_ENV.BITLABS_API_TOKEN,
        'X-User-Id': userId,
      },
    };
    await getSurveys(
      CONFIG_ENV.BITLABS_API_TOKEN,
      userId,
      (surveys) => {
        const sortedSurveys = surveys.sort((a, b) => b.value - a.value);
        setSurveys(sortedSurveys);
      },
      (error) => console.log('[bitlabs] [get surveys] error:', error.message)
    );

    try {
      const response = await axios.get('https://api.bitlabs.ai/v2/client/offers?in_app=true', options);
      setOffers(response?.data?.data?.offers);
    } catch (err) {
      console.log('[bitlabs] [fetch offers] error:', {
        err,
      });
    }

    setLoading(false);
  };

  return {
    offers,
    surveys,
    loading,
  };
};
