import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

// Utils
import { processNetworkError, processNetworkSuccess } from './network-manager';
import { processErrorMessage, ProcessErrorMessageType } from './process-error-message';

// Constants
import { CONFIG_ENV } from '../config/env';

// Store
import { store } from '../store';

const onResponseSuccess = (response: AxiosResponse) => {
  processNetworkSuccess(store);
  return response;
};

const onResponseError = (error: ProcessErrorMessageType) => {
  const originalRequest = error.config;
  if (!error.response) {
    const originalUrl = originalRequest.url;
    processNetworkError(
      store,
      error,
      originalUrl.includes(CONFIG_ENV.LOGIN_ENDPOINT) ||
        originalUrl.includes(CONFIG_ENV.SIGNUP_ENDPOINT) ||
        originalUrl.includes(CONFIG_ENV.OAUTH_ENDPOINT)
    );
  } else return Promise.reject(processErrorMessage(error));
};

export const createAxiosInstance = (data: AxiosRequestConfig) => {
  const newInstance = axios.create({ ...data });

  // Attach interceptor
  newInstance.interceptors.response.use(onResponseSuccess, onResponseError);

  return newInstance;
};
