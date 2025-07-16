import { AxiosError } from 'axios';

// Constants
import { NETWORK_ISSUES_ROUTE } from '../constants/routes';

// Utils
import { navigate } from '../router/navigation-service';

// Store
import { AppStore } from '../store';

// Actions
import { networkUpdateInternetStatus, networkUpdateNumberOfErrors } from '../actions/network-manager';

export const isNetworkError = (error: AxiosError) =>
  error && (error.message === 'Network Error' || error.message === 'timeout of 15000ms exceeded');

export const processNetworkError = (store: AppStore, error: AxiosError, isAuth?: boolean) => {
  if (isNetworkError(error)) {
    store.dispatch(networkUpdateNumberOfErrors(false));
    const networkManagerState = store.getState().networkManager;

    const shouldNavigateToErrorScreen = networkManagerState.numberOfErrors >= 7 || isAuth;
    const hasInternet = networkManagerState.hasInternet;
    if ((hasInternet || hasInternet === null) && shouldNavigateToErrorScreen) {
      store.dispatch(networkUpdateInternetStatus(false));
      navigate(NETWORK_ISSUES_ROUTE);
    }
    if (isAuth) throw new Error('Please check your connection and try again.');
  }
};

export const processNetworkSuccess = (store: AppStore) => {
  const hasInternet = store.getState().networkManager.hasInternet;
  if (!hasInternet) store.dispatch(networkUpdateInternetStatus(true));
  store.dispatch(networkUpdateNumberOfErrors(true));
};
