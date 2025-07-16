/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import axios, { AxiosResponse } from 'axios';
import { DEFAULT_HEADERS } from '../constants/api';
import { ZBD_BTC_USD_TICKER_URL } from '../constants/fiat';
import { baseGet } from './base';
import type { BaseResponse } from '../types/services/responses';
import type { FetchBTCUSDFiatType } from '../types/fiat';

export const currencyApi: any = axios.create({
  baseURL: ZBD_BTC_USD_TICKER_URL,
  headers: DEFAULT_HEADERS,
  timeout: 4000,
});

export const getBTCUSD = (): Promise<AxiosResponse<BaseResponse<FetchBTCUSDFiatType>>> =>
  baseGet({
    api: currencyApi,
    url: '',
  });
