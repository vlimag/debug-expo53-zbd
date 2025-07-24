/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import axios, { AxiosResponse } from 'axios';
import { getDefaultHeaders } from '../constants/api';
import { ZBD_BTC_USD_TICKER_URL } from '../constants/fiat';
import { baseGet } from './base';
import type { BaseResponse } from '../types/services/responses';
import type { FetchBTCUSDFiatType } from '../types/fiat';

export const currencyApi: any = axios.create({
  baseURL: ZBD_BTC_USD_TICKER_URL,
  timeout: 4000,
});

// Set headers using interceptor to evaluate at runtime
currencyApi.interceptors.request.use((config) => {
  config.headers = { ...config.headers, ...getDefaultHeaders() };
  return config;
});

export const getBTCUSD = (): Promise<AxiosResponse<BaseResponse<FetchBTCUSDFiatType>>> =>
  baseGet({
    api: currencyApi,
    url: '',
  });
