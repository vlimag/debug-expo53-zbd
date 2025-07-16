/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE App can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import axios, { AxiosResponse } from 'axios';
import { basePost } from './base';
import type { QRCodeAuthType } from '../types/account/qr-auth';
import { CONFIG_ENV } from '../config/env';
import type { StandardResponse } from '../types/services/responses';

const defaultHeaders = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
};

export const oauth2Api: any = axios.create({
  baseURL: CONFIG_ENV.API_OAUTH2_BASE_URL,
  headers: defaultHeaders,
  timeout: 4000,
});
// JWT Tokens
export const setOAuth2JWTTokenStorage = (token: string): any => {
  if (token) {
    oauth2Api.defaults.headers.common.Authorization = `Bearer ${token}`;
  }
};

export const unsetOAuth2JWTTokenStorage = (): any => {
  oauth2Api.defaults.headers.common.Authorization = '';
};

export const postQROAuth2Actions = (
  data: QRCodeAuthType
): Promise<AxiosResponse<StandardResponse<{ action: string; status: string }>>> =>
  basePost({
    api: oauth2Api,
    url: '/oauth2/qrcode-login',
    data,
  });
