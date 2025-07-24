/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import axios, { AxiosResponse } from 'axios';
import { getDefaultHeaders } from '../constants/api';
import { CONFIG_ENV } from '../config/env';
import { baseGet } from './base';
import type { BaseResponse } from '../types/services/responses';

export const api: any = axios.create({
  baseURL: CONFIG_ENV.PUBLIC_API_BASE_URL,
});

// Set headers using interceptor to evaluate at runtime
api.interceptors.request.use((config) => {
  config.headers = { ...config.headers, ...getDefaultHeaders() };
  return config;
});
// Gets User information from a gamertag
export const getUserByGamertag = (gamertag: string): Promise<AxiosResponse<BaseResponse<Record<string, any>>>> =>
  baseGet({
    api,
    url: `${CONFIG_ENV.PUBLIC_FETCH_USER_BY_GAMERTAG}/${gamertag}`,
  });

export const getSignUpTerms = (): any =>
  baseGet({
    api,
    url: `${CONFIG_ENV.GET_DISCLOSURES}`,
  });
