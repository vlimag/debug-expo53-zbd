/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import * as RNLocalize from 'react-native-localize';

// Services
import {
  linkUserLNAddress,
  getUserLNAddresses,
  getUserSupportedAccounts,
  patchUserLNAddress,
  unlinkUserLNAddress,
  getHubDBTable,
  postIdVerificationBitnob,
} from '../services/api';
import { zebe } from '../utils/zebe';
import { isToggleEnabled } from '../services/unleash';

// Utils
import { toastError, toastSuccess } from '../utils/toast';

// Constants
import {
  FETCH_PARTNERS_ERROR,
  FETCH_PARTNERS_REQUEST,
  FETCH_PARTNERS_SUCCESS,
  LINK_USER_ADDRESS_ERROR,
  LINK_USER_ADDRESS_REQUEST,
  LINK_USER_ADDRESS_SUCCESS,
  UNLINK_USER_ADDRESS_ERROR,
  UNLINK_USER_ADDRESS_REQUEST,
  UNLINK_USER_ADDRESS_SUCCESS,
  FETCH_USER_LN_ADDRESS_ERROR,
  FETCH_USER_LN_ADDRESS_REQUEST,
  FETCH_USER_LN_ADDRESS_SUCCESS,
  FETCH_HUBSPOT_LIGHTNING_PROVIDERS_SUCCESS,
  FETCH_HUBSPOT_LINKED_ACCOUNTS_SUCCESS,
} from '../constants/actions';
import {
  ALLOWED_KNOWN_PROVIDERS,
  ALLOWED_SUGGESTED_PARTNERS,
  BITNOB_TYPE,
  PATCH_OP,
} from '../constants/account-linking';
import { UNLEASH_BITNOB } from '../constants/unleash';
import { CONFIG_ENV } from '../config/env';
// Router
import { goBack, navigate, pop } from '../router/navigation-service';
// Types
import type { ErrorType } from '../types/error';
import type { Action, ThunkAction, Dispatch, GetState } from '../types/redux';
import type { AccountPartnersType, LinkUserAddrType } from '../types/account-linking';
import {
  ALL_COUNTRIES,
  HUBDB_COUNTRIES,
  HUBDB_PARTNER_TYPE,
  HUBDB_PLATFORM_LA_TYPE,
  HUBDB_TOP_UP,
} from '../constants/cash-out';
import { BITNOB_DENIED_ROUTE, LINKING_PARTNER_ROUTE } from '../constants/routes';
import { fetchUser } from './user';
import { DELETE_METHOD, POST_METHOD } from '../constants/api';

const fetchUserLNAddressesError = (error: ErrorType): Action => ({
  type: FETCH_USER_LN_ADDRESS_ERROR,
  payload: {
    error,
  },
});

// Todo: define linked account transfer type
const fetchUserLNAddressesSuccess = (data: any): Action => ({
  type: FETCH_USER_LN_ADDRESS_SUCCESS,
  payload: data,
});

const fetchUserLNAddressesRequest = (): Action => ({
  type: FETCH_USER_LN_ADDRESS_REQUEST,
  payload: {},
});

export const fetchUserLNAddresses: () => ThunkAction = () => async (dispatch: Dispatch) => {
  try {
    dispatch(fetchUserLNAddressesRequest());
    const [error, result] = await zebe(getUserLNAddresses());

    if (error) {
      throw new Error(error?.message);
    }

    if (result) {
      const { data } = result;
      dispatch(fetchUserLNAddressesSuccess(data?.data));
      return data?.data;
    }
  } catch (error) {
    dispatch(fetchUserLNAddressesError(error));
    console.log(error);
  }
};

const fetchUserSupportedAccountsError = (error: ErrorType): Action => ({
  type: FETCH_PARTNERS_ERROR,
  payload: {
    error,
  },
});

const fetchUserSupportedAccountsSuccess = (data: AccountPartnersType): Action => ({
  type: FETCH_PARTNERS_SUCCESS,
  payload: data,
});

const fetchUserSupportedAccountsRequest = (): Action => ({
  type: FETCH_PARTNERS_REQUEST,
  payload: {},
});

export const fetchUserSupportedAccounts: () => ThunkAction = () => async (dispatch: Dispatch, getState: GetState) => {
  try {
    const {
      account: {
        data: { isIdVerified },
      },
    } = getState();

    if (isIdVerified) {
      dispatch(fetchUserSupportedAccountsRequest());
      const [error, result] = await zebe(getUserSupportedAccounts());

      if (error) {
        throw new Error(error?.message);
      }

      if (result) {
        const linkedAccounts = result.data;
        dispatch(fetchUserSupportedAccountsSuccess(linkedAccounts?.data || []));
        return linkedAccounts;
      }
    } else throw new Error('User is not id verified');
  } catch (error) {
    console.log(error);
    dispatch(fetchUserSupportedAccountsError(error));
    return [];
  }
};

const fetchHubspotLinkedAccountsSuccess = (data: AccountPartnersType): Action => ({
  type: FETCH_HUBSPOT_LINKED_ACCOUNTS_SUCCESS,
  payload: data,
});

export const fetchHubspotLinkedAccounts: () => ThunkAction = () => async (dispatch: Dispatch, getState: GetState) => {
  const {
    linkedAccounts: { userLinkedAddresses },
  } = getState();
  const typeArr = userLinkedAddresses?.map((addr) => addr.type);
  const [error, result] = await zebe(getHubDBTable(CONFIG_ENV.HS_LINKED_ACCOUNTS_SUGGESTED_PARTNERS));
  if (error) console.log('Error fetching Hubspot Linked Accounts:', error);

  if (result) {
    const isBitnobEnabled = await isToggleEnabled(UNLEASH_BITNOB);
    const allowedPartners = isBitnobEnabled
      ? ALLOWED_SUGGESTED_PARTNERS
      : ALLOWED_SUGGESTED_PARTNERS.filter((partner) => partner !== BITNOB_TYPE);
    const country = RNLocalize.getCountry() || 'US';
    const filteredByCountry = (result.data?.data || [])
      .filter((acc) => {
        const countryArray = Array.from(new Set(acc[HUBDB_COUNTRIES]?.map((countryData) => countryData.label)));
        return (
          countryArray.includes(ALL_COUNTRIES) ||
          countryArray.includes(country) ||
          typeArr.includes(acc[HUBDB_PLATFORM_LA_TYPE])
        );
      })
      .filter((el) => el[HUBDB_PARTNER_TYPE]?.label !== HUBDB_TOP_UP)
      .filter((el) => allowedPartners.includes(el?.[HUBDB_PLATFORM_LA_TYPE]))
      .map((values) => ({
        values,
      }));
    dispatch(fetchHubspotLinkedAccountsSuccess(filteredByCountry || []));
    return filteredByCountry;
  }

  return {};
};

const fetchHubspotLightningProvidersSuccess = (data: AccountPartnersType): Action => ({
  type: FETCH_HUBSPOT_LIGHTNING_PROVIDERS_SUCCESS,
  payload: data,
});

export const fetchHubspotLightningProviders: () => ThunkAction = () => async (dispatch: Dispatch) => {
  const [error, result] = await zebe(getHubDBTable(CONFIG_ENV.HS_KNOWN_PROV_LIGHTNING_ADDRESS));
  if (error) console.log('Error fetching Hubspot Lightning Providers:', error);

  if (result) {
    const data = (result.data?.data || [])
      .filter((el) => ALLOWED_KNOWN_PROVIDERS.includes(el?.[HUBDB_PLATFORM_LA_TYPE]))
      .map((values) => ({
        values,
      }));
    dispatch(fetchHubspotLightningProvidersSuccess(data));
  }

  return {};
};

const linkUserAddressError = (error: ErrorType): Action => ({
  type: LINK_USER_ADDRESS_ERROR,
  payload: {
    error,
  },
});

// Todo: define linked account transfer type
const linkUserAddressSuccess = (): Action => ({
  type: LINK_USER_ADDRESS_SUCCESS,
  payload: {},
});

const linkUserAddressRequest = (): Action => ({
  type: LINK_USER_ADDRESS_REQUEST,
  payload: {},
});

export const linkUserAddress =
  (params: LinkUserAddrType): ThunkAction =>
  async (dispatch) => {
    const { operation, errorMessage, pop2, ...requestParams } = params;

    try {
      dispatch(linkUserAddressRequest());

      const handleOp = () => (operation === PATCH_OP ? patchUserLNAddress : linkUserLNAddress);

      const apiRequest = handleOp();
      const [error, result] = await zebe(apiRequest(requestParams));

      if (error) {
        throw new Error(error?.message);
      }

      if (result?.data?.success) {
        dispatch(fetchUserLNAddresses());
        setTimeout(() => {
          dispatch(linkUserAddressSuccess());
          toastSuccess('Account successfully linked.');
          if (pop2) pop(2);
          if (!pop2) goBack();
        }, 600);
        return result.data;
      }

      throw new Error('There was an issue. Please try again.');
    } catch (error) {
      dispatch(linkUserAddressError(error));
      toastError(errorMessage || 'There was an issue. Please try again.', {
        message: String(error),
        route: CONFIG_ENV.USER_LN_ADDRESS,
      });
      console.log(error);
    }
  };

const unlinkUserAddressError = (error: ErrorType): Action => ({
  type: UNLINK_USER_ADDRESS_ERROR,
  payload: {
    error,
  },
});

// Todo: define linked account transfer type
const unlinkUserAddressSuccess = (): Action => ({
  type: UNLINK_USER_ADDRESS_SUCCESS,
  payload: {},
});

const unlinkUserAddressRequest = (): Action => ({
  type: UNLINK_USER_ADDRESS_REQUEST,
  payload: {},
});

export const unlinkUserAddress =
  (lnAddressId: string): ThunkAction =>
  async (dispatch) => {
    try {
      dispatch(unlinkUserAddressRequest());
      const [error, result] = await zebe(
        unlinkUserLNAddress({
          lnAddressId,
        })
      );

      if (error) {
        throw new Error(error?.message);
      }

      if (result) {
        setTimeout(() => {
          dispatch(fetchUserLNAddresses());
          toastSuccess('Account successfully unlinked.');
        }, 400);
        dispatch(unlinkUserAddressSuccess());
        goBack();
        return {};
      }
    } catch (error) {
      dispatch(unlinkUserAddressError(error));
      toastError('There was an issue. Please try again.', {
        message: String(error),
        route: CONFIG_ENV.USER_LN_ADDRESS,
        method: DELETE_METHOD,
      });
      console.log(error);
    }
  };

export const fetchBitnobUserData: (code?: string) => ThunkAction =
  (code: string) => async (dispatch: Dispatch, getState: GetState) => {
    try {
      const [error, result] = await zebe(
        postIdVerificationBitnob({
          code,
        })
      );

      if (error) {
        if (error.message?.includes('verification level')) return navigate(BITNOB_DENIED_ROUTE);
        throw new Error(error.message);
      }

      if (result) {
        const { data } = result;
        const {
          data: { lnAddress },
        } = data;

        if (lnAddress) {
          const errorMessage = 'Your Bitnob Lightning Address needs to be enabled';
          const linkParams = {
            type: BITNOB_TYPE,
            lnAddress,
            errorMessage,
            pop2: true,
          };
          const linkedData = await dispatch(linkUserAddress(linkParams));
          setTimeout(async () => {
            await dispatch(fetchUser());
            await dispatch(fetchUserLNAddresses());
            if (!linkedData) goBack();

            if (linkedData) {
              setTimeout(() => {
                const { linkedAccounts } = getState();
                const bitnobHubDBData = linkedAccounts.suggestedPartnersTable.find(
                  (el) => el.values?.[HUBDB_PLATFORM_LA_TYPE] === BITNOB_TYPE
                );
                const bitnobData = {
                  ...bitnobHubDBData,
                  isBitnob: true,
                  isLinked: true,
                  ...linkedAccounts.userLinkedAddresses.find(
                    (addr) => addr.type === bitnobHubDBData.values?.[HUBDB_PLATFORM_LA_TYPE].toUpperCase()
                  ),
                };
                navigate(LINKING_PARTNER_ROUTE, {
                  partner: bitnobData,
                  isBitnob: true,
                  isLinked: true,
                });
              }, 100);
            }
          }, 400);
          return data?.data;
        }

        throw new Error('Ln Address not Found');
      }
    } catch (error) {
      toastError(String(error).split('Error: ')?.[1], {
        message: String(error),
        route: CONFIG_ENV.ID_VERIFICATION_BITNOB,
        method: POST_METHOD,
      });
      goBack();
    }
  };
