/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import axios, { AxiosResponse } from 'axios';
import { DEFAULT_HEADERS } from '../constants/api';
import { CONFIG_ENV } from '../config/env';
import { baseGet } from './base';
import type { BaseResponse } from '../types/services/responses';

export const api: any = axios.create({
  baseURL: CONFIG_ENV.PUBLIC_API_BASE_URL,
  headers: DEFAULT_HEADERS,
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
