/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import { Platform } from 'react-native';
import qs from 'query-string';
import { encodeURI } from 'js-base64';

// Services
import { basePost, baseGet, basePatch, baseDelete, basePut } from './base';
import { AdvertisingIdentifiers } from './advertising-identifiers';
import { api as publicApi } from './public-api';

// Constants
import { getDefaultHeaders, USER_TYPE_TAG_HEADER, backendTarget } from '../constants/api';
import { PW_JWT_TOKEN } from '../constants/jwt';
import { TRANSACTION_TYPES } from '../constants/transactions';
import { CONFIG_ENV } from '../config/env';
import {
  APPSFLYER_ID,
  DUMMY_VISITOR_ID,
  FINGEPRINT_REQUEST_ID,
  REQUEST_ID,
  VISITOR_ID,
} from '../constants/fingerprint';
import {
  BANXA_ERROR_CHECKOUT_DEEPLINK,
  BANXA_CANCEL_CHECKOUT_DEEPLINK,
  BANXA_SUCCESS_CHECKOUT_DEEPLINK,
} from '../constants/deeplinking';

// Types
import type {
  PostOAuthPayloadType,
  PostLinkUserLNAddress,
  PatchUserFCMTokenType,
  PostPayInvoicePayloadType,
  Post2FAValidatePayloadType,
  PostProbeInvoicePayloadType,
  PostCreateInvoicePayloadType,
  PostRegisterUserFCMTokenType,
  PostCreateVoucherPayloadType,
  PostRedeemVoucherPayloadType,
  PostRevokeVoucherPayloadType,
  PostValidateEmailVerification,
  PostIdVerificationPassbaseProcessingType,
  BackupCodeValidatePayloadType,
} from '../types/services/api';
import type { LoginUserParamsType, PatchUserPayloadType, SignUpUserPayloadType, UserType } from '../types/account/user';
import type { QRCodeAuthType } from '../types/account/qr-auth';
import type { Settings } from '../types/account/settings';
import type { BitstampTopUpParamsType } from '../types/bitstamp';
import { PostAppReview, PromptConfigResponse } from '../types/prompts';
import {
  AdsConfig,
  BaseMagnetoResponse,
  EarnPromosResponseType,
  OnboardinQuestResponse,
  ReferredUsersResponse,
  UserPreferencesResponse,
} from '../types/api';
import { CustomOfferStatuses, LaunchDataNoAuthResponseType } from '../types/launch-data';
import {
  AppOffersResponseType,
  AppSortOptions,
  MagnetoEarnContestEarningsType,
  MagnetoZbdActiveContestType,
  MagnetoZbdContestSatsMultiplierType,
  MagnetoZbdOfferCategoryType,
  MagnetoZbdUserContestEntriesType,
  UserOffersSortEnum,
  AppUserOfferType,
} from '../types/earn/zbd-offers';
import { EarnActivityResponse, EarnContestEarningsType, EarnPendingEarningsResponse } from '../types/earn-activity';
import { ClickResult } from '../hooks/query/custom-offers/useCreateCustomOfferClick';
import type {
  BaseResponse,
  StandardResponse,
  FlexibleResponse,
  CurrencyConversionResponse,
  IpAddressResponse,
  BirthdayResponse,
  WalletLimitsResponse,
  UsernameAvailabilityResponse,
  StaticChargeResponse,
  CurrencyResponse,
  CashOutOptionsResponse,
} from '../types/services/responses';
import type { WalletType } from '../types/wallet/wallet';
import type { FetchTransactionDataType, TransactionType } from '../types/wallet/transaction';
import type { VoucherType, CreatedVoucherDataType } from '../types/wallet/voucher';
import type { InvoiceType, ProbeInvoiceType } from '../types/wallet/invoice';
import type { ChargeType } from '../types/wallet/charge';
import type { DisclosureType, StatementType } from '../types/compliance';
import type { LinkedBankType } from '../types/plaid/account';
import type { LightningAddressType } from '../types/lightning-address';
import type { EntityType } from '../types/peer-payment';
import type { ArcadeQuestHookResponse } from '../types/earn';
import type { RewardsUser } from '../types/rewards-sdk';
import type { AccountPartnersType } from '../types/account-linking';
import type { AdgateOffer, AdgateHistoryOffer } from '../types/earn/adgate';

// Utils
import { createAxiosInstance } from '../utils/axios';
import { delay } from '../utils/helpers';
import { objectToQueryString } from '../utils/url';
import { buildQueryParamsForOffers } from '../utils/zbd-offers';
import { removeCharsAtPositions } from '../utils/string';

export const api = createAxiosInstance({
  baseURL: CONFIG_ENV.API_BASE_URL,
  timeout: 15000,
});

// Set headers using interceptor to evaluate at runtime
api.interceptors.request.use((config) => {
  config.headers = { ...config.headers, ...getDefaultHeaders() };
  return config;
});

export const apiV1NoInternal = createAxiosInstance({
  baseURL: CONFIG_ENV.API_BASE_PUBLIC_URL,
  timeout: 15000,
});

// Set headers using interceptor to evaluate at runtime
apiV1NoInternal.interceptors.request.use((config) => {
  config.headers = { ...config.headers, ...getDefaultHeaders() };
  return config;
});

export const apiV2 = createAxiosInstance({
  baseURL: CONFIG_ENV.API_BASE_URL_V2,
  timeout: 15000,
});

// Set headers using interceptor to evaluate at runtime
apiV2.interceptors.request.use((config) => {
  config.headers = { ...config.headers, ...getDefaultHeaders() };
  return config;
});

export const apiV2Auth = createAxiosInstance({
  baseURL: CONFIG_ENV.API_BASE_URL_V2_AUTH,
  timeout: 15000,
});

// Set headers using interceptor to evaluate at runtime
apiV2Auth.interceptors.request.use((config) => {
  config.headers = { ...config.headers, ...getDefaultHeaders() };
  return config;
});

export const magneto = createAxiosInstance({
  baseURL: CONFIG_ENV.MAGNETO_V1,
  timeout: 15000,
});

// Set headers using interceptor to evaluate at runtime
magneto.interceptors.request.use((config) => {
  config.headers = { ...config.headers, ...getDefaultHeaders() };
  return config;
});

export const magnetoV2 = createAxiosInstance({
  baseURL: CONFIG_ENV.MAGNETO_V2,
  timeout: 15000,
});

// Set headers using interceptor to evaluate at runtime
magnetoV2.interceptors.request.use((config) => {
  config.headers = { ...config.headers, ...getDefaultHeaders() };
  return config;
});

export const magnetoV3 = createAxiosInstance({
  baseURL: CONFIG_ENV.MAGNETO_V3,
  timeout: 15000,
});

// Set headers using interceptor to evaluate at runtime
magnetoV3.interceptors.request.use((config) => {
  config.headers = { ...config.headers, ...getDefaultHeaders() };
  return config;
});

export const apiV0 = createAxiosInstance({
  baseURL: CONFIG_ENV.API_V0_BASE_PUBLIC_URL,
  timeout: 15000,
});

// Set headers using interceptor to evaluate at runtime
apiV0.interceptors.request.use((config) => {
  config.headers = { ...config.headers, ...getDefaultHeaders() };
  return config;
});

export const isMagnetoAuthorized = () => !!magneto.defaults.headers.common.Authorization;

// JWT Tokens
export const setJWTTokenStorage = (token: string): void => {
  if (token) {
    if (__DEV__) console.log(`\n##### JWT Token: ${token}\n\n.....`);
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    apiV2.defaults.headers.common.Authorization = `Bearer ${token}`;
    publicApi.defaults.headers.common.Authorization = `Bearer ${token}`;
    magneto.defaults.headers.common.Authorization = `Bearer ${token}`;
    magnetoV2.defaults.headers.common.Authorization = `Bearer ${token}`;
    magnetoV3.defaults.headers.common.Authorization = `Bearer ${token}`;
    apiV1NoInternal.defaults.headers.common.Authorization = `Bearer ${token}`;
    apiV0.defaults.headers.common.Authorization = `Bearer ${token}`;
  }
};

export const unsetJWTTokenStorage = (): void => {
  api.defaults.headers.common.Authorization = '';
  apiV2.defaults.headers.common.Authorization = '';
  magneto.defaults.headers.common.Authorization = '';
  magnetoV2.defaults.headers.common.Authorization = '';
  magnetoV3.defaults.headers.common.Authorization = '';
  publicApi.defaults.headers.common.Authorization = '';
  apiV1NoInternal.defaults.headers.common.Authorization = '';
  apiV0.defaults.headers.common.Authorization = '';
};

// Set VisitorId header on magneto
// Password Tokens
export const setPasswordTokenStorage = (token: string): void => {
  if (token) {
    api.defaults.headers.common[PW_JWT_TOKEN] = token;
    apiV2.defaults.headers.common[PW_JWT_TOKEN] = token;
    magneto.defaults.headers.common[PW_JWT_TOKEN] = token;
    magnetoV2.defaults.headers.common[PW_JWT_TOKEN] = token;
    magnetoV3.defaults.headers.common[PW_JWT_TOKEN] = token;
    apiV1NoInternal.defaults.headers.common[PW_JWT_TOKEN] = token;
    publicApi.defaults.headers.common.Authorization = '';
    apiV0.defaults.headers.common[PW_JWT_TOKEN] = token;
  }
};

export const unsetPasswordTokenStorage = (): void => {
  api.defaults.headers.common[PW_JWT_TOKEN] = '';
  apiV2.defaults.headers.common[PW_JWT_TOKEN] = '';
  magneto.defaults.headers.common[PW_JWT_TOKEN] = '';
  magnetoV2.defaults.headers.common[PW_JWT_TOKEN] = '';
  magnetoV3.defaults.headers.common[PW_JWT_TOKEN] = '';
  publicApi.defaults.headers.common.Authorization = '';
  apiV1NoInternal.defaults.headers.common.Authorization = '';
  apiV0.defaults.headers.common[PW_JWT_TOKEN] = '';
};

// VisitorId header
export const setVisitorIdAndRequestId = (visitorId: string, requestId: string) => {
  if (visitorId) {
    if (__DEV__) {
      // Formatting to easily find in terminal
      console.log(`\n##### Fingerprint Data
Visitor ID: ${visitorId}
Request ID: ${requestId};
\n.....`);
    }

    // Magneto fingerprint headers
    magneto.defaults.headers.common[VISITOR_ID] = visitorId;
    magneto.defaults.headers.common[REQUEST_ID] = requestId;
    magnetoV2.defaults.headers.common[VISITOR_ID] = visitorId;
    magnetoV2.defaults.headers.common[REQUEST_ID] = requestId;
    magnetoV3.defaults.headers.common[VISITOR_ID] = visitorId;
    magnetoV3.defaults.headers.common[REQUEST_ID] = requestId;

    if (visitorId !== DUMMY_VISITOR_ID) {
      // Auth v2 fingerprint headers
      apiV2Auth.defaults.headers.common[VISITOR_ID] = visitorId;
      apiV2Auth.defaults.headers.common[FINGEPRINT_REQUEST_ID] = requestId;

      // API fingerprint headers
      api.defaults.headers.common[REQUEST_ID] = requestId;
      apiV2Auth.defaults.headers.common[REQUEST_ID] = requestId;

      // API V1 fingerprint headers
      apiV1NoInternal.defaults.headers.common[VISITOR_ID] = visitorId;
      apiV1NoInternal.defaults.headers.common[REQUEST_ID] = requestId;
    }
  }
};
// Appsflyer header
export const setAppsflyerHeader = (appsflyerId) => {
  if (appsflyerId) {
    if (__DEV__) console.log('appsflyerId:', appsflyerId);
    magneto.defaults.headers.common[APPSFLYER_ID] = appsflyerId;
    magnetoV2.defaults.headers.common[APPSFLYER_ID] = appsflyerId;
    magnetoV3.defaults.headers.common[APPSFLYER_ID] = appsflyerId;
    publicApi.defaults.headers.common.Authorization = '';
    apiV1NoInternal.defaults.headers.common.Authorization = '';
    apiV0.defaults.headers.common[APPSFLYER_ID] = appsflyerId;
  }
};

export const setCommonHeader = ({
  header,
  value,
  target,
}: {
  header: string;
  value?: string | null;
  target: backendTarget[];
}) => {
  if (value) {
    if (__DEV__) console.log(`${header}:`, value);
    if (target.includes(backendTarget.magneto)) {
      magneto.defaults.headers.common[header] = value;
      magnetoV2.defaults.headers.common[header] = value;
      magnetoV3.defaults.headers.common[header] = value;
    }
    if (target.includes(backendTarget.platform)) {
      apiV0.defaults.headers.common[header] = value;
      api.defaults.headers.common[header] = value;
      apiV2.defaults.headers.common[header] = value;
      publicApi.defaults.headers.common[header] = value;
      apiV1NoInternal.defaults.headers.common[header] = value;
    }
    if (target.includes(backendTarget.platformAuth)) {
      apiV2Auth.defaults.headers.common[header] = value;
    }
  }
};

// Function to get VisitorId header value
export const getVisitorIdFromAPIHeader = () => {
  const visitorId = apiV2Auth.defaults.headers.common[VISITOR_ID];
  if (__DEV__) console.log('Retrieved visitorId:', visitorId);
  return visitorId;
};

// Function to retry a request
const retryRequest = async (error: AxiosError, retryCount: number = 3, retryDelay: number = 500) => {
  if (retryCount === 0 || !error?.config) throw error;
  if (error.code === 'ECONNABORTED' || (error.message === 'Network Error' && !error.response)) {
    await delay(retryDelay);
    // nosemgrep
    return axios({
      ...error.config,
      baseURL: undefined, // Axios transforms the baseURL + url to a full url in the config, so we need to undefined the baseURL here
    });
  }
  throw error;
};

// Function to setup retry mechanism on axios apis
const setupAxiosRetry = (axiosInstance: AxiosInstance, retryCount = 3, retryDelay = 500) => {
  axiosInstance.interceptors.request.use(
    (config) => config,
    (error) => Promise.reject(error)
  );
  axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
      try {
        return await retryRequest(error, retryCount, retryDelay);
      } catch (retryError) {
        return Promise.reject(retryError);
      }
    }
  );
};

// Magneto calls have retry mechanism available within react-query
// built in feature, so we don't need to add it here
setupAxiosRetry(api, 3, 500);
setupAxiosRetry(apiV2, 3, 500);
setupAxiosRetry(apiV2Auth, 3, 500);

// App Settings
export const getTempTermVisible = (): Promise<{ data: { isVisible: boolean } }> =>
  baseGet({
    api,
    url: CONFIG_ENV.TEMP_TERM_VISIBLE_ENDPOINT,
  });
// Users
export const postSignUp = async (
  data: SignUpUserPayloadType
): Promise<AxiosResponse<BaseResponse<{ user: UserType; token: string }>>> => {
  return basePost({
    api: apiV2Auth,
    url: CONFIG_ENV.SIGNUP_ENDPOINT,
    data,
  });
};

export const postLogin = async (
  data: LoginUserParamsType
): Promise<AxiosResponse<BaseResponse<{ user: UserType; token: string }>>> => {
  apiV2Auth.defaults.headers.common[USER_TYPE_TAG_HEADER] = removeCharsAtPositions({ string: encodeURI(data.email) });
  return basePost({
    api: apiV2Auth,
    url: CONFIG_ENV.LOGIN_ENDPOINT,
    data,
  });
};

export const getUser = (): Promise<{ data: { data: UserType; token: string } } | any> =>
  baseGet({
    api,
    url: CONFIG_ENV.MY_USER_ENDPOINT,
  });

// Get User V2
// This is planned to become the new user endpoint but still WIP
// on data migraiton
export const getUserV2 = (): Promise<AxiosResponse<StandardResponse<UserType>> | any> =>
  baseGet({
    api: apiV1NoInternal,
    url: CONFIG_ENV.MY_USER_ENDPOINT_V2,
  });

export const getBirthday = (): Promise<AxiosResponse<{ data: BirthdayResponse }>> =>
  baseGet({
    api,
    url: CONFIG_ENV.PERSON,
  });

export const setBirthday = (data: {
  dateOfBirth: string;
}): Promise<AxiosResponse<StandardResponse<BirthdayResponse>>> =>
  basePost({
    api,
    url: CONFIG_ENV.PERSON,
    data,
  });

export const patchBirthday = (data: {
  dateOfBirth: string;
}): Promise<AxiosResponse<StandardResponse<BirthdayResponse>>> =>
  basePatch({
    api,
    url: CONFIG_ENV.PERSON,
    data,
  });

export const patchUser = (data: PatchUserPayloadType): Promise<AxiosResponse<StandardResponse<UserType>> | any> =>
  basePatch({
    api,
    url: CONFIG_ENV.MY_USER_ENDPOINT,
    data,
  });

export const deleteUser = (): Promise<AxiosResponse<BaseResponse<{ deleted: boolean }>>> =>
  baseDelete({
    api,
    url: CONFIG_ENV.USERS_ENDPOINT,
  });

export const getPlaidLinkToken = (data: {
  redirectUrl?: string;
  packageName?: string;
}): Promise<AxiosResponse<StandardResponse<{ linkToken: string }>>> =>
  basePost({
    api,
    url: CONFIG_ENV.PLAID_LINK_TOKEN,
    data,
  });

export const getPlaidAccounts = (): Promise<AxiosResponse<StandardResponse<{ accounts: LinkedBankType[] }>>> =>
  baseGet({
    api,
    url: CONFIG_ENV.PLAID_ACCOUNTS,
  });

export const postPlaidLinkAccount = ({
  publicToken,
  institutionId,
}: {
  publicToken: string;
  institutionId: string;
}): Promise<AxiosResponse<StandardResponse<{ linked: boolean }>>> =>
  basePost({
    api,
    url: CONFIG_ENV.PLAID_LINK_ACCOUNT,
    data: { publicToken, institutionId },
  });

export const postPlaidUnlinkAccount = ({
  accessTokenId,
}: {
  accessTokenId: string;
}): Promise<AxiosResponse<StandardResponse<{ unlinked: boolean }>>> =>
  basePost({
    api,
    url: CONFIG_ENV.PLAID_UNLINK_ACCOUNT,
    data: { accessTokenId },
  });

// Account Linking
export const getUserLNAddresses = (): Promise<AxiosResponse<StandardResponse<{ addresses: LightningAddressType[] }>>> =>
  baseGet({
    api,
    url: CONFIG_ENV.USER_LN_ADDRESS,
  });

export const linkUserLNAddress = (
  data: PostLinkUserLNAddress
): Promise<AxiosResponse<StandardResponse<{ linked: boolean }>>> =>
  basePost({
    api,
    url: CONFIG_ENV.USER_LN_ADDRESS,
    data,
  });

export const unlinkUserLNAddress = (
  data: Record<string, any> | Record<string, any>[]
): Promise<AxiosResponse<StandardResponse<{ unlinked: boolean }>>> =>
  baseDelete({
    api,
    url: CONFIG_ENV.USER_LN_ADDRESS,
    data,
  });

export const patchUserLNAddress = (
  data: PostLinkUserLNAddress
): Promise<AxiosResponse<StandardResponse<{ linked: boolean }>>> =>
  basePatch({
    api,
    url: CONFIG_ENV.USER_LN_ADDRESS,
    data,
  });

export const getUserSupportedAccounts = (): Promise<AxiosResponse<BaseResponse<AccountPartnersType>>> =>
  baseGet({
    api,
    url: CONFIG_ENV.GET_USER_SUPPORTED_ACCOUNTS,
  });

export const getMsatsToCurrency = (
  amount: number
): Promise<AxiosResponse<StandardResponse<CurrencyConversionResponse>> | any> =>
  baseGet({
    api: apiV2,
    url: `${CONFIG_ENV.MSATS_TO_CURRENCY}/${amount}/latest`,
  });

export const getCurrencyToMsats = (amount: number): Promise<AxiosResponse<BaseResponse<CurrencyConversionResponse>>> =>
  baseGet({
    api: apiV2,
    url: `${CONFIG_ENV.CURRENCY_TO_MSATS}/latest?amount=${amount}`,
  });

export const getWallet = (): Promise<AxiosResponse<StandardResponse<WalletType>> | any> =>
  baseGet({
    api: apiV2,
    url: CONFIG_ENV.MY_WALLET_ENDPOINT,
  });

export const getTransactions = (
  page: number,
  pageSize: number | null | undefined
): Promise<
  | AxiosResponse<StandardResponse<{ results: TransactionType[]; total: number; preferredCurrencyISOCode?: string }>>
  | any
> =>
  baseGet({
    api: apiV2,
    url: `${CONFIG_ENV.TRANSACTIONS_ENDPOINT}?page=${page}&pageSize=${String(pageSize)}&pendingStaticCharges=0`,
  });

export const getRecentBitstampTxs = (
  page: number = 0,
  pageSize: number = 8
): Promise<AxiosResponse<BaseResponse<FetchTransactionDataType>>> => {
  const params = {
    type: TRANSACTION_TYPES.BTS_TOP_UP,
    pageSize: String(pageSize),
    page: String(page),
  };
  const queryString = new URLSearchParams(params).toString();
  return baseGet({
    api,
    url: `${CONFIG_ENV.TRANSACTIONS_ENDPOINT}?${queryString}`,
  });
};

export const getVoucherTransactions = (): Promise<AxiosResponse<BaseResponse<Array<TransactionType>>>> =>
  baseGet({
    api,
    url: CONFIG_ENV.TRANSACTIONS_VOUCHER_ENDPOINT,
  });

export const getVouchers = (): Promise<AxiosResponse<BaseResponse<{ results: VoucherType[] }>>> =>
  baseGet({
    api,
    url: CONFIG_ENV.VOUCHERS_ENDPOINT,
  });

export const getVoucherByTxId = (txId: string, txType: string): Promise<AxiosResponse<BaseResponse<VoucherType>>> =>
  baseGet({
    api,
    url: `${CONFIG_ENV.VOUCHERS_ENDPOINT}/tx/${txId}/txType/${txType}`,
  });

// Lightning
export const postPayInvoice = async (
  data: PostPayInvoicePayloadType
): Promise<AxiosResponse<BaseResponse<InvoiceType>>> =>
  basePost({
    api,
    url: CONFIG_ENV.PAYMENTS_ENDPOINT,
    data,
  });

export const postPayInvoiceV2 = async (
  data: PostPayInvoicePayloadType
): Promise<AxiosResponse<BaseResponse<InvoiceType>>> =>
  basePost({
    api,
    url: CONFIG_ENV.PAYMENTS_ENDPOINT_2,
    data,
  });

export const postCreateInvoice = async (
  data: PostCreateInvoicePayloadType
): Promise<AxiosResponse<BaseResponse<ChargeType>> | any> =>
  basePost({
    api,
    url: CONFIG_ENV.CHARGES_ENDPOINT,
    data,
  });

export const postProbeInvoice = async (
  data: PostProbeInvoicePayloadType
): Promise<AxiosResponse<BaseResponse<ProbeInvoiceType>> | any> =>
  basePost({
    api,
    url: CONFIG_ENV.PROBE_INVOICE_ENDPOINT,
    data,
  });
// Vouchers
export const postRedeemVoucher = async (
  data: PostRedeemVoucherPayloadType
): Promise<AxiosResponse<BaseResponse<VoucherType>>> =>
  basePost({
    api,
    url: CONFIG_ENV.REDEEM_VOUCHER_ENDPOINT,
    data,
  });

export const postRevokeVoucher = async (
  data: PostRevokeVoucherPayloadType
): Promise<AxiosResponse<BaseResponse<VoucherType>>> =>
  basePost({
    api,
    url: CONFIG_ENV.REVOKE_VOUCHER_ENDPOINT,
    data,
  });

export const postCreateVoucher = async (
  data: PostCreateVoucherPayloadType
): Promise<AxiosResponse<BaseResponse<CreatedVoucherDataType>>> =>
  basePost({
    api,
    url: CONFIG_ENV.CREATE_VOUCHER_ENDPOINT,
    data,
  });

export const postTwoFactorAuth = async (): Promise<
  AxiosResponse<BaseResponse<{ secret: string; qrCode: string }>> | any
> =>
  basePost({
    api,
    url: CONFIG_ENV.TWO_FACTOR_AUTH_CODE_ENDPOINT,
  });

export const postEnableTwoFactor = async (
  data: Post2FAValidatePayloadType
): Promise<AxiosResponse<BaseResponse<{ enabled: boolean }>> | any> =>
  basePost({
    api,
    url: CONFIG_ENV.ENABLE_TWO_FACTOR_ENDPOINT,
    data,
  });

export const postDisableTwoFactor = async (
  data: Post2FAValidatePayloadType
): Promise<AxiosResponse<BaseResponse<{ isValid: boolean }>>> =>
  basePost({
    api,
    url: CONFIG_ENV.DISABLE_TWO_FACTOR_ENDPOINT,
    data,
  });

export const postTwoFactorValidate = async (
  data: Post2FAValidatePayloadType
): Promise<AxiosResponse<BaseResponse<{ valid: boolean; token?: string }>> | any> => {
  return basePost({
    api,
    url: CONFIG_ENV.TWO_FACTOR_AUTH_VALIDATE_ENDPOINT,
    data,
  });
};

// Reset Password (Send reset password link)
export const postResetPassword = async (email?: string): Promise<AxiosResponse<BaseResponse<{ sent: boolean }>>> =>
  basePost({
    api,
    url: CONFIG_ENV.FORGOT_PASSWORD_ENDPOINT,
    data: {
      email,
    },
  });

export const postOAuth = async (
  data: PostOAuthPayloadType
): Promise<AxiosResponse<StandardResponse<{ user: UserType; token: string }>> | any> => {
  return basePost({
    api: apiV2Auth,
    url: CONFIG_ENV.OAUTH_ENDPOINT,
    data,
  });
};

export const getOAuthUserInfo = (): Promise<
  AxiosResponse<BaseResponse<{ provider: string; email: string; name: string; verified: boolean }>>
> =>
  baseGet({
    api,
    url: CONFIG_ENV.OAUTH_INFO_ENDPOINT,
  });

// Email Verification
export const postValidateEmailVerification = async (
  data: PostValidateEmailVerification
): Promise<AxiosResponse<BaseResponse<{ verified: boolean }>>> =>
  basePost({
    api,
    url: CONFIG_ENV.VALIDATE_EMAIL_VERIFICATION_ENDPOINT,
    data,
  });

// Send Email Verification
export const postSendEmailVerification = async (): Promise<AxiosResponse<BaseResponse<{ sent: boolean }>>> =>
  basePost({
    api,
    url: CONFIG_ENV.SEND_EMAIL_VERIFICATION_ENDPOINT,
  });

// Id Verification Provider
export const getIdVerificationProvider = (): Promise<
  AxiosResponse<FlexibleResponse<{ provider: string; enabled: boolean }>>
> =>
  baseGet({
    api,
    url: CONFIG_ENV.ID_VERIFICATION_PROVIDER_ENDPOINT,
  });

// Id Verification getOnfido Token
export const getIdVerificationOnfidoToken = (): Promise<
  AxiosResponse<BaseResponse<{ token: string; expiresAt: string }>>
> =>
  baseGet({
    api,
    url: CONFIG_ENV.ID_VERIFICATION_ONFIDO_TOKEN,
  });

// Id Verification Onfido Workflow Run ID
export const postOnfidoWorkflowRunID = (): Promise<
  AxiosResponse<FlexibleResponse<{ workflowRunId: string; sdkToken: string }>>
> =>
  basePost({
    api,
    url: CONFIG_ENV.ID_VERIFICATION_ONFIDO_WORKFLOW_ID,
  });

// Id Verification Status
export const getIdVerificationStatus = (): Promise<
  AxiosResponse<FlexibleResponse<{ status: string; provider: string; submittedAt?: string }>>
> =>
  baseGet({
    api,
    url: CONFIG_ENV.ID_VERIFICATION_STATUS_ENDPOINT,
  });

// Id Verification Passbase Processing
export const postIdVerificationPassbaseProcessing = (
  data: PostIdVerificationPassbaseProcessingType
): Promise<AxiosResponse<BaseResponse<{ processed: boolean; status: string }>>> =>
  basePost({
    api,
    url: CONFIG_ENV.ID_VERIFICATION_PASSBASE_STATUS_PROCESSING,
    data,
  });

// Id Verification Bitnob Processing
export const postIdVerificationBitnob = (
  data: PostIdVerificationPassbaseProcessingType
): Promise<AxiosResponse<BaseResponse<{ lnAddress: string }>>> =>
  basePost({
    api,
    url: CONFIG_ENV.ID_VERIFICATION_BITNOB,
    data,
  });

// Register new User FCM Token
export const postRegisterUserFCMToken = (
  data: PostRegisterUserFCMTokenType
): Promise<AxiosResponse<BaseResponse<{ registered: boolean; deviceId: string }>> | any> =>
  basePost({
    api,
    url: CONFIG_ENV.DEVICES_ENDPOINT,
    data,
  });

// Patch User FCM Token
export const patchUserFCMToken = (
  data: PatchUserFCMTokenType
): Promise<AxiosResponse<BaseResponse<{ updated: boolean; deviceId: string }>>> =>
  basePatch({
    api,
    url: CONFIG_ENV.DEVICES_ENDPOINT,
    data,
  });

// Gets a User's Static Charge
export const getUserStaticCharge = (): Promise<AxiosResponse<StandardResponse<StaticChargeResponse>> | any> =>
  baseGet({
    api,
    url: CONFIG_ENV.ZBD_GG_ENDPOINT,
  });

// Updates a User's Static Charge
export const patchUserStaticCharge = (
  data: Record<string, any>
): Promise<AxiosResponse<StandardResponse<StaticChargeResponse>>> =>
  basePatch({
    api,
    url: CONFIG_ENV.ZBD_GG_ENDPOINT,
    data,
  });

// Creates a new Bitstamp Top Up
export const postBTSTopUp = (
  data: BitstampTopUpParamsType
): Promise<AxiosResponse<StandardResponse<{ id: string; status: string; amount: string }>>> =>
  basePost({
    api,
    url: CONFIG_ENV.BITSTAMP_TOP_UP_ENDPOINT,
    data,
  });

// Gets whether a username is available for the taking
export const getUsernameAvailability = (
  username: string
): Promise<AxiosResponse<StandardResponse<UsernameAvailabilityResponse>> | any> =>
  baseGet({
    api,
    url: `${CONFIG_ENV.USERNAME_AVAILABLE_ENDPOINT}/${username}`,
  });

// Get Peer Payment requests
export const getPeerPayments = (): Promise<AxiosResponse<BaseResponse<Array<Record<string, any>>>>> =>
  baseGet({
    api,
    url: CONFIG_ENV.PEER_PAYMENT_2_ENDPOINT,
  });

// Get public entities by id
export const getEntitiesById = (ids: Array<string>): Promise<AxiosResponse<BaseResponse<Array<EntityType>>>> => {
  const query = ids.join(',');
  return baseGet({
    api,
    url: `${CONFIG_ENV.ENTITIES_FETCH_BY_ID_ENDPOINT}?ids=${query}`,
  });
};

// Get public user details by User Id
export const getUsersByUserIds = (
  userIds: Array<string>
): Promise<
  AxiosResponse<BaseResponse<Array<{ id: string; name: string; username: string; image?: string; publicBio?: string }>>>
> => {
  const query = userIds.join(',');
  return baseGet({
    api,
    url: `${CONFIG_ENV.USER_FETCH_BY_USER_ID_ENDPOINT}?userIds=${query}`,
  });
};

// Create Peer Payment request or send
export const postPeerPayment = (
  data: Record<string, any>
): Promise<AxiosResponse<BaseResponse<Array<{ success: boolean; data: Record<string, any> }>>> | any> =>
  basePost({
    api,
    url: CONFIG_ENV.PEER_PAYMENT_2_ENDPOINT,
    data,
  });

// Updates an existing peer payment request
export const postPeerPaymentUpdate = (
  data: Record<string, any>
): Promise<AxiosResponse<BaseResponse<{ success: boolean }>> | any> =>
  basePost({
    api,
    url: CONFIG_ENV.PEER_PAYMENT_2_UPDATE_ENDPOINT,
    data,
  });

// Gets whether a username by username or email
export const getUserByUsernameEmail = (
  term: string
): Promise<
  AxiosResponse<BaseResponse<Array<{ id: string; name: string; username: string; image?: string; publicBio?: string }>>>
> =>
  baseGet({
    api,
    url: `${CONFIG_ENV.USER_SEARCH_BY_USERNAME_EMAIL_ENDPOINT}?term=${term}`,
  });

// Return exact match of user
export const getOneUserByGamerTagExact = (
  gamertag: string
): Promise<
  | AxiosResponse<
      StandardResponse<{
        id: string;
        name: string;
        username: string;
        image?: string;
        publicBio?: string;
        isPublicPayPageEnabled: boolean;
      }>
    >
  | any
> =>
  baseGet({
    api,
    url: `${CONFIG_ENV.GAMER_TAG_ENDPOINT}/${gamertag}`,
  });

// Current Wallet limits
export const getCurrentWalletLimits = (): Promise<AxiosResponse<StandardResponse<WalletLimitsResponse>>> =>
  baseGet({
    api,
    url: CONFIG_ENV.CURRENT_LIMITS_ENDPOINT,
  });

// All available currencies
export const getCurrencies = (): Promise<AxiosResponse<StandardResponse<{ currencies: CurrencyResponse[] }>>> =>
  baseGet({
    api: apiV2,
    url: CONFIG_ENV.CURRENCIES,
  });

// Get all settings
export const getSettings = (): Promise<AxiosResponse<StandardResponse<Settings>>> =>
  baseGet({
    api: apiV2,
    url: CONFIG_ENV.SETTINGS,
  });

// Update settings
export const postSettings = (data: Settings): Promise<AxiosResponse<StandardResponse<Settings>>> => {
  return basePatch({
    api: apiV2,
    url: CONFIG_ENV.SETTINGS,
    data,
  });
};

// QR Auth
export const postQRAuthActions = (
  data: QRCodeAuthType
): Promise<AxiosResponse<StandardResponse<{ action: string; status: string }>>> =>
  basePost({
    api,
    url: CONFIG_ENV.QRAUTH_ENDPOINT,
    data,
  });

// Get a set of Backup codes for 2FA
export const get2FABackupCode = (): Promise<AxiosResponse<BaseResponse<{ codes: string[] }>> | any> =>
  baseGet({
    api,
    url: CONFIG_ENV.GET_2FA_BACKUP_ENDPOINT,
  });

// Validates Backup code
export const validate2FABackupCode = (
  data: BackupCodeValidatePayloadType
): Promise<AxiosResponse<BaseResponse<{ isValid: boolean; token?: string }>> | any> => {
  return basePost({
    api,
    url: CONFIG_ENV.LOGIN_2FA_BACKUP_VALIDATE_ENDPOINT,
    data,
  });
};

// Connected Apps
export const getConnectedApps = (): Promise<AxiosResponse<BaseResponse<Array<Record<string, any>>>>> => {
  return baseGet({
    api,
    url: CONFIG_ENV.GET_CONNECTED_APPS,
  });
};

export const getConnectedAppDetails = (id: string): Promise<AxiosResponse<BaseResponse<Record<string, any>>>> => {
  return baseGet({
    api,
    url: `${CONFIG_ENV.GET_CONNECTED_APP_DETAILS}/${id}`,
  });
};

export const revokeAuthorization = (id: string): Promise<AxiosResponse<{ success: boolean }>> => {
  return baseDelete({
    api,
    url: `${CONFIG_ENV.GET_CONNECTED_APPS}/${id}`,
  });
};

// Get signed URL for S3 uploader
export const getSignedUrl = (signObject: string): Promise<{ data: { fileKey: string; signedUrl: string } }> =>
  baseGet({
    api,
    url: `${CONFIG_ENV.S3_SIGN_ENDPOINT}?base64=${signObject}`,
  });

// HubDB
export const getHubDBTable = (
  tableId: string
): Promise<
  | AxiosResponse<{
      data: Array<{
        id: string;
        values: Record<string, any>;
        createdAt: string;
        updatedAt: string;
      }>;
    }>
  | any
> =>
  baseGet({
    api,
    url: `${CONFIG_ENV.GET_HUBDB_TABLE}/${tableId}`,
  });

// * MAGNETO * //
// Polls
export const getAdConfig = (params: { user_agent: string | null; language: string | null; ad_id: string | null }) => {
  const queryString = qs.stringify(params);
  return baseGet<BaseMagnetoResponse<AdsConfig>>({
    api: magnetoV3,
    url: `${CONFIG_ENV.GET_AD_CONFIG}?${queryString}`,
  });
};

// Quests
export const getOnboardingQuestConfig = (): Promise<OnboardinQuestResponse> => {
  return baseGet({
    api: magnetoV2,
    url: `${CONFIG_ENV.GET_ONBOARDING_QUESTS}`,
  });
};

export const getArcadeQuestConfig = (): Promise<AxiosResponse<BaseMagnetoResponse<ArcadeQuestHookResponse>> | any> => {
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.GET_ARCADE_QUEST}`,
  });
};

export const startArcadeQuest = (): Promise<AxiosResponse<BaseMagnetoResponse<any>> | any> => {
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.START_ARCADE_QUEST}`,
  });
};

export const claimOnboardingQuest = (
  data: Record<string, any>
): Promise<AxiosResponse<BaseMagnetoResponse<{ bonusAmount: number }>> | any> => {
  return basePost({
    api: magnetoV2,
    url: `${CONFIG_ENV.PAY_ONBOARDING_QUEST}`,
    data,
  });
};

export const ackQuestExpired = (
  data: Record<string, any>
): Promise<AxiosResponse<BaseMagnetoResponse<{ success: boolean }>> | any> => {
  return basePost({
    api: magneto,
    url: `${CONFIG_ENV.ACK_EXPIRED_QUEST}`,
    data,
  });
};

export const expireArcadeQuest = (): Promise<AxiosResponse<BaseMagnetoResponse<Record<string, any>>>> => {
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.EXPIRE_ARCADE_QUEST}`,
  });
};

export const claimArcadeQuest = (): Promise<AxiosResponse<BaseMagnetoResponse<Record<string, any>>>> => {
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.CLAIM_ARCADE_QUEST}`,
  });
};

export const getApplovinAllowed = (
  country: string
): Promise<
  AxiosResponse<
    BaseMagnetoResponse<{
      allowed: boolean;
      country: string;
      platform: string;
      count: number;
      ipCount: number;
      payout_amount: number;
    }>
  >
> => {
  const params = {
    country,
    platform: Platform.OS,
  };
  const queryString = new URLSearchParams(params).toString();
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.GET_APPLOVIN_ALLOWED}?${queryString}`,
  });
};

export const getTodaysPoll = (
  params = {}
): Promise<
  | AxiosResponse<
      BaseMagnetoResponse<{
        id: string;
        question: string;
        answer_choice_a: string;
        answer_choice_b: string;
        answer_choice_c: string;
        answer_choice_d: string;
      }>
    >
  | any
> => {
  const queryString = new URLSearchParams(params).toString();
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.GET_TODAYS_POLL}?${queryString}`,
  });
};

export const getPollStatus = (
  id: string
): Promise<AxiosResponse<BaseMagnetoResponse<{ status: string; canVote: boolean }>> | any> => {
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.GET_POLL_STATUS}?id=${id}`,
  });
};

export const getPollConfig = (): Promise<
  AxiosResponse<BaseMagnetoResponse<{ enabled: boolean; config: Record<string, any> }>>
> =>
  baseGet({
    api: magneto,
    url: CONFIG_ENV.GET_POLL_CONFIG,
  });

export const getPollResults = (
  params: Record<string, any>
): Promise<
  AxiosResponse<BaseMagnetoResponse<{ results: Array<{ option: string; votes: number; percentage: number }> }>> | any
> => {
  const queryString = new URLSearchParams(params).toString();
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.GET_POLL_RESULTS}?${queryString}`,
  });
};

export const postPoll = (
  data: any
): Promise<AxiosResponse<BaseMagnetoResponse<{ submitted: boolean; points?: number }>> | any> =>
  basePost({
    api: magneto,
    url: CONFIG_ENV.SUBMIT_POLL,
    data,
  });

export const claimPoll = (
  data: any
): Promise<AxiosResponse<BaseMagnetoResponse<{ claimed: boolean; reward: number }>>> =>
  basePost({
    api: magneto,
    url: CONFIG_ENV.CLAIM_POLL,
    data,
  });

export const getPollStreak = async (): Promise<AxiosResponse<BaseMagnetoResponse<{ streak: number }>>> => {
  return baseGet({
    api: magneto,
    url: CONFIG_ENV.POLL_STREAK,
  });
};

// Social Invite
export const postSocialInviteValidate = (
  code: string
): Promise<AxiosResponse<BaseMagnetoResponse<{ valid: boolean; reward?: { amount: number; currency: string } }>>> =>
  basePost({
    api: magneto,
    url: CONFIG_ENV.SOCIAL_INVITE_VALIDATE,
    data: {
      inviteCode: code,
    },
  });

export const getCashoutOptions = (
  params: any
): Promise<AxiosResponse<BaseMagnetoResponse<Array<CashOutOptionsResponse>>>> => {
  const queryString = new URLSearchParams(params).toString();
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.CASHOUT_CONFIG}?${queryString}`,
  });
};

export const getUserPreferences = async () => {
  return baseGet<BaseMagnetoResponse<UserPreferencesResponse>>({
    api: magneto,
    url: CONFIG_ENV.USER_PREFERENCES,
  });
};

export const updateUserPreferences = async (data) => {
  return basePut<BaseMagnetoResponse<UserPreferencesResponse>>({
    api: magneto,
    url: CONFIG_ENV.USER_PREFERENCES,
    data,
  });
};

export const getReferredUsers = async () => {
  return baseGet<BaseMagnetoResponse<ReferredUsersResponse>>({
    api: magneto,
    url: CONFIG_ENV.REFERRED_USERS,
  });
};

// Adgate
export const getAdgateUserOffers = (
  params: any
): Promise<AxiosResponse<BaseMagnetoResponse<{ offers: AdgateOffer[] }>>> => {
  const queryString = qs.stringify(params);
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.ADGATE_USER_OFFERS}?${queryString}`,
  });
};

export const getAdgateUserHistory = (
  params: any
): Promise<AxiosResponse<BaseMagnetoResponse<{ history: AdgateHistoryOffer[] }>>> => {
  const queryString = new URLSearchParams(params).toString();
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.ADGATE_USER_HISTORY}?${queryString}`,
  });
};

export const getAdgateOfferHistory = (params: any): Promise<AxiosResponse<BaseMagnetoResponse<AdgateHistoryOffer>>> => {
  const queryString = new URLSearchParams(params).toString();
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.ADGATE_USER_OFFER_HISTORY}?${queryString}`,
  });
};

// Prompts
export const getPromptsConfig = async (): Promise<AxiosResponse<PromptConfigResponse>> => {
  return baseGet({
    api: magneto,
    url: CONFIG_ENV.PROMPTS_GET_CONFIG,
  });
};

export const postAppReview = async (data: PostAppReview): Promise<AxiosResponse<BaseMagnetoResponse<any>> | any> => {
  return basePost({
    api: magneto,
    url: CONFIG_ENV.POST_APP_REVIEW,
    data: {
      cta_click: data.ctaClick,
      rating: data.rating,
    },
  });
};

// Promos
export const getPromos = async (): Promise<AxiosResponse<EarnPromosResponseType>> => {
  return baseGet({
    api: magneto,
    url: CONFIG_ENV.EARN_PROMOS,
  });
};

export const getHealthZbd = (): Promise<AxiosResponse<BaseMagnetoResponse<{ status: string; timestamp: string }>>> =>
  baseGet({
    api: magneto,
    url: CONFIG_ENV.HEALTH_ZBD,
  });

export const getAuthLaunchData = (): Promise<
  AxiosResponse<
    BaseMagnetoResponse<{
      customOffers: any[];
      userPreferences: UserPreferencesResponse;
      maintenanceMode: boolean;
      netRevenueProxy?: any;
      adgateData?: any;
      btcChartData?: any;
    }>
  >
> =>
  baseGet({
    api: magneto,
    url: CONFIG_ENV.LAUNCH_DATA_AUTH,
  });

export const sendLaunchDataAuth = (data: {
  advertisingIdentifiers?: AdvertisingIdentifiers;
}): Promise<AxiosResponse<BaseMagnetoResponse<{ sent: boolean }>>> =>
  basePost({
    api: magneto,
    url: CONFIG_ENV.LAUNCH_DATA_AUTH,
    data,
  });

export const hideCustomOffer = (data: {
  custom_offer_id: string;
  status: CustomOfferStatuses;
}): Promise<AxiosResponse<BaseMagnetoResponse<{ hidden: boolean }>>> =>
  basePost({
    api: magneto,
    url: CONFIG_ENV.UPDATE_CUSTOM_OFFER_STATUS,
    data: { customOfferStatuses: data },
  });

export const createCustomOfferClick = (data: {
  customOfferId: string;
  amountSats: number;
  title: string;
  subtitle: string;
  offerUrl: string;
  trackingPlatform: string;
}): Promise<AxiosResponse<ClickResult>> =>
  basePost({
    api: magneto,
    url: CONFIG_ENV.CREATE_CUSTOM_OFFER_CLICK,
    data,
  });

export const getNoAuthLaunchData = (): Promise<AxiosResponse<LaunchDataNoAuthResponseType>> =>
  baseGet({
    api: magneto,
    url: CONFIG_ENV.LAUNCH_DATA_NO_AUTH,
  });

export const getIpAddress = (): Promise<AxiosResponse<BaseResponse<IpAddressResponse>>> =>
  baseGet({
    api: magneto,
    url: CONFIG_ENV.USER_IP_ADDRESS,
  });

export const getEarnActivity = ({
  page,
}: {
  page: number;
}): Promise<AxiosResponse<BaseMagnetoResponse<EarnActivityResponse>>> => {
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.EARN_ACTIVITY}?page=${page}`,
  });
};

export const getEarnPendingEarnings = (): Promise<AxiosResponse<BaseMagnetoResponse<EarnPendingEarningsResponse>>> => {
  return baseGet({
    api: magneto,
    url: CONFIG_ENV.EARN_PENDING_EARNINGS,
  });
};

export const getZbdOffersUserContestEarnings = (): Promise<AxiosResponse<MagnetoEarnContestEarningsType>> => {
  return baseGet({
    api: magneto,
    url: CONFIG_ENV.EARN_CONTEST_EARNINGS,
  });
};

/**
 * ZBD OFFERS API
 */
export const getHotZbdOffers = async (): Promise<AxiosResponse<AppOffersResponseType>> =>
  await baseGet({
    api: magneto,
    url: `${CONFIG_ENV.FIRST_PARTY_OFFERS.OFFERS}`,
  });

export const getZbdOffers = ({
  currentPage = 0,
  totalPages,
  categoryName = null,
  sort = null,
}: {
  currentPage: number;
  totalPages: number | null;
  categoryName?: string | null;
  sort?: AppSortOptions;
}): Promise<AxiosResponse<AppOffersResponseType>> => {
  const queryString = buildQueryParamsForOffers({
    currentPage,
    totalPages,
    categoryName,
    sort,
  });
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.FIRST_PARTY_OFFERS.OFFERS}?${queryString}`,
  });
};

export const getZbdOfferDetails = ({
  sessionId,
  offerId,
}: {
  sessionId: string;
  offerId: string;
}): Promise<AxiosResponse<AppOffersResponseType>> => {
  const queryString = objectToQueryString({
    'session-id': sessionId,
    'offer-id': offerId,
  });
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.FIRST_PARTY_OFFERS.OFFER_DETAILS}?${queryString}`,
  });
};

export const getZbdOfferLink = ({
  gkViewId,
  viewId,
  offerId,
}: {
  gkViewId: string;
  viewId: string;
  offerId: string;
}): Promise<AxiosResponse<AppOffersResponseType>> => {
  const queryString = objectToQueryString({
    'view-id': viewId,
    'offer-id': offerId,
    'gk-view-id': gkViewId,
  });
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.FIRST_PARTY_OFFERS.GET_LINK}?${queryString}`,
  });
};

export const getZbdOffersCategories = (): Promise<
  AxiosResponse<BaseMagnetoResponse<MagnetoZbdOfferCategoryType[]>>
> => {
  return baseGet({
    api: magneto,
    url: CONFIG_ENV.FIRST_PARTY_OFFERS.CATEGORIES,
  });
};

export const getZbdOffersUserEarnings = (): Promise<AxiosResponse<EarnContestEarningsType>> => {
  return baseGet({
    api: magneto,
    url: CONFIG_ENV.FIRST_PARTY_OFFERS.USER_EARNING,
  });
};

export const getZbdOffersActiveContest = (): Promise<AxiosResponse<MagnetoZbdActiveContestType>> => {
  return baseGet({
    api: magneto,
    url: CONFIG_ENV.FIRST_PARTY_OFFERS.ACTIVE_CONTEST,
  });
};

export const getZbdOffersUserContestEntries = (): Promise<AxiosResponse<MagnetoZbdUserContestEntriesType>> => {
  return baseGet({
    api: magneto,
    url: CONFIG_ENV.FIRST_PARTY_OFFERS.USER_CONTEST_ENTRIES,
  });
};

export const getZbdOffersContestSatsMultiplier = (): Promise<AxiosResponse<MagnetoZbdContestSatsMultiplierType>> => {
  return baseGet({
    api: magneto,
    url: CONFIG_ENV.FIRST_PARTY_OFFERS.CONTEST_SATS_MULTIPLIER,
  });
};

export const getZbdOffersUserOffers = ({
  currentPage = 0,
  totalPages,
  categoryName = null,
  sort = null,
}: {
  currentPage: number;
  totalPages: number | null;
  categoryName?: string | null;
  sort?: UserOffersSortEnum;
}): Promise<
  AxiosResponse<BaseMagnetoResponse<{ currentPage: number; totalPages: number; items: AppUserOfferType[] }>>
> => {
  const queryString = buildQueryParamsForOffers({
    currentPage,
    totalPages,
    categoryName,
    sort,
  });
  return baseGet({
    api: magneto,
    url: `${CONFIG_ENV.FIRST_PARTY_OFFERS.USER_OFFERS}?${queryString}`,
  });
};

// End MAGNETO API

// Banxa
export const getBanxaQuote = async (
  walletId: string,
  amount: number,
  currency: string
): Promise<
  | AxiosResponse<
      BaseResponse<{
        btcPrice: number;
        buyLimits: { minDollarBuyAmount: number; maxDollarBuyAmount: number };
        btcAmount: number;
      }>
    >
  | any
> =>
  baseGet({
    api,
    url: `${CONFIG_ENV.WALLETS}/${walletId}/buy-bitcoin/quote?currency=${currency}&amount=${amount}`,
  });

export const postBanxaOrder = async (
  walletId: string,
  amount: number
): Promise<AxiosResponse<BaseResponse<{ checkoutUrl: string }>> | any> => {
  return basePost({
    api,
    url: `${CONFIG_ENV.WALLETS}/${walletId}/buy-bitcoin/order`,
    data: {
      amount,
      // Always USD For now
      currency: 'USD',
      redirectUrlOnSuccess: `zbd://${BANXA_SUCCESS_CHECKOUT_DEEPLINK}`,
      redirectUrlOnCancelled: `zbd://${BANXA_CANCEL_CHECKOUT_DEEPLINK}`,
      redirectUrlOnFailure: `zbd://${BANXA_ERROR_CHECKOUT_DEEPLINK}`,
    },
  });
};

// Rewards SDK
export const getRewards = (
  rewardsUserId: string,
  visitorId: string
): Promise<AxiosResponse<BaseResponse<{ rewardsUsers: RewardsUser[] }>> | any> => {
  const params = rewardsUserId ? `rewardsUserId=${rewardsUserId}` : `visitorId=${visitorId}`;

  return baseGet({
    api: apiV1NoInternal,
    url: `${CONFIG_ENV.REWARDS}/users?${params}`,
  });
};

export const postRewardLink = (
  rewardsUserId: string
): Promise<AxiosResponse<{ success: boolean; message: string }>> => {
  return basePost({
    api: apiV1NoInternal,
    url: `${CONFIG_ENV.REWARDS}/users/${rewardsUserId}/link`,
    data: {
      rewardsUserId,
    },
  });
};

export const getRewardsSDKAppsByUser = ({
  userId,
}: {
  userId: string;
}): Promise<AxiosResponse<BaseResponse<{ rewardsUsers: RewardsUser[] }>> | any> => {
  return baseGet({
    api: apiV1NoInternal,
    url: `${CONFIG_ENV.REWARDS}/users?userId=${userId}`,
  });
};

export const revokeConnectedSdkAppAuth = (rewardsAppId: string): Promise<AxiosResponse<{ success: boolean }>> => {
  return basePost({
    api: apiV1NoInternal,
    url: `${CONFIG_ENV.REWARDS}/users/unlink`,
    data: {
      rewardsAppId,
    },
  });
};

// Compliance
export const getDisclosures = (): Promise<AxiosResponse<BaseResponse<DisclosureType[]>> | any> =>
  baseGet({
    api: apiV1NoInternal,
    url: CONFIG_ENV.DISCLOSURES,
  });

export const getStatements = (): Promise<AxiosResponse<BaseResponse<{ statements: StatementType[] }>> | any> =>
  baseGet({
    api: apiV0,
    url: CONFIG_ENV.STATEMENTS,
  });

export const postDisclosureAgreements = (data: {
  disclosure_ids: number[];
}): Promise<AxiosResponse<BaseResponse<{ success: boolean }>> | any> =>
  basePost({
    api: apiV1NoInternal,
    url: '/disclosures/agreements',
    data,
  });
