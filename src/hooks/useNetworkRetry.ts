import { useSelector } from 'react-redux';
import { useQuery } from 'react-query';

// Utils
import { goBack } from '../router/navigation-service';
import { refreshAppData } from '../utils/refresh-app-data';
import { zebe } from '../utils/zebe';
import { toastError } from '../utils/toast';

// Actions
import { fetchWallet } from '../actions/fetch-wallet';
import { networkUpdateInternetStatus, networkUpdateNumberOfErrors } from '../actions/network-manager';

// Store
import { store } from '../store';

// Selectors
import { selectAccountUserId } from '../selectors/account';

// Constants
import { NO_INTERNET } from '../constants/messages';
import { NETWORK_RETRY } from '../constants/queries';

// Services
import { getHealthZbd } from '../services/api';

export const useNetworkRetry = (errorMessage = NO_INTERNET) => {
  const userId = useSelector(selectAccountUserId);

  const handleTryAgain = async () => {
    if (userId) {
      const wallet = await store.dispatch(fetchWallet());
      if (wallet) {
        // reset number of errors
        store.dispatch(networkUpdateNumberOfErrors(true, true));
        store.dispatch(networkUpdateInternetStatus(true));
        // refetch app data
        await refreshAppData(store);
        goBack();
      } else toastError(errorMessage);
    } else {
      // Query magneto to test connection
      const [, result] = await zebe(getHealthZbd());
      if (result) goBack();
      else toastError(errorMessage);
    }
  };

  const { isLoading, refetch, isRefetching } = useQuery({
    queryKey: [NETWORK_RETRY],
    queryFn: handleTryAgain,
    onError: () => {},
    retry: 0,
    enabled: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  return {
    isLoading,
    isRefetching,
    refetch,
  };
};
