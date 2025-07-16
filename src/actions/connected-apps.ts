/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

// Constants
import {
  DISCONNECT_APP_ERROR,
  DISCONNECT_APP_REQUEST,
  DISCONNECT_APP_SUCCESS,
  FETCH_CONNECTED_APPS_ERROR,
  FETCH_CONNECTED_APPS_REQUEST,
  FETCH_CONNECTED_APPS_SUCCESS,
  FETCH_CONNECTED_APP_DETAILS_ERROR,
  FETCH_CONNECTED_APP_DETAILS_REQUEST,
  FETCH_CONNECTED_APP_DETAILS_SUCCESS,
} from '../constants/actions';

// Services
import {
  getConnectedAppDetails,
  getConnectedApps,
  getRewardsSDKAppsByUser,
  revokeAuthorization,
  revokeConnectedSdkAppAuth,
} from '../services/api';
import { newRelicLog } from '../services/new-relic';

// Utils
import { toastError, toastSuccess } from '../utils/toast';
import { zebe } from '../utils/zebe';

// Selectors
import { selectAccountUserId } from '../selectors/account';

// Types
import type { ErrorType } from '../types/error';
import type { Action, Dispatch, GetState, ThunkAction } from '../types/redux';
import { LinkedGameProps } from '../types/account-linking';
import { FeaturesEnum } from '../types/app/features';

const fetchConnectedAppsError = (error: ErrorType): Action => ({
  type: FETCH_CONNECTED_APPS_ERROR,
  payload: {
    error,
  },
});

// Todo: define linked account transfer type
const fetchConnectedAppsSuccess = (data: any): Action => ({
  type: FETCH_CONNECTED_APPS_SUCCESS,
  payload: data,
});

const fetchConnectedAppsRequest = (): Action => ({
  type: FETCH_CONNECTED_APPS_REQUEST,
  payload: {},
});

export const fetchConnectedApps: () => ThunkAction = () => async (dispatch: Dispatch, getState: GetState) => {
  try {
    dispatch(fetchConnectedAppsRequest());
    const userId = selectAccountUserId(getState());

    const fetchAndMergeApps = async ({ userId }: { userId: string }) => {
      try {
        const [[connectedAppsError, connectedAppsRes], [connectedSdkAppsError, rewardsAppsRes]] = await Promise.all([
          zebe(getConnectedApps()),
          zebe(getRewardsSDKAppsByUser({ userId })),
        ]);

        let connectedApps = [];
        let rewardsUsers = [];

        if (connectedAppsError) {
          console.error('Error fetching getConnectedApps:', connectedAppsError);
        } else {
          connectedApps = connectedAppsRes?.data?.data || [];
        }

        if (connectedSdkAppsError) {
          console.error('Error fetching getRewardsSDKAppsByUser:', connectedSdkAppsError);
        } else {
          rewardsUsers = rewardsAppsRes?.data?.data?.rewardsUsers || [];
        }

        // Mapping the rewardsUsers to match the connectedApps naming
        const mappedRewardsApps = rewardsUsers.map((item) => ({
          ...item,
          id: item.rewardsAppId,
          createdAt: item.createdAt,
          entityDescription: item.description,
          entityImage: item.iconUrl,
          entityName: item.description,
          expiresAt: null,
        }));

        return [...connectedApps, ...mappedRewardsApps].sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      } catch (err) {
        console.error('Unexpected error fetching apps:', err);
        return [];
      }
    };

    const connectedApps = await fetchAndMergeApps({ userId });

    dispatch(fetchConnectedAppsSuccess(connectedApps));
  } catch (error) {
    dispatch(fetchConnectedAppsError(error));
    console.log(error);
  }
};

const fetchConnectedAppDetailsError = (error: ErrorType): Action => ({
  type: FETCH_CONNECTED_APP_DETAILS_ERROR,
  payload: {
    error,
  },
});

// Todo: define linked account transfer type
const fetchConnectedAppDetailsSuccess = (data: any): Action => ({
  type: FETCH_CONNECTED_APP_DETAILS_SUCCESS,
  payload: data,
});

const fetchConnectedAppDetailsRequest = (): Action => ({
  type: FETCH_CONNECTED_APP_DETAILS_REQUEST,
  payload: {},
});

export const fetchConnectedAppDetails: (gameId: string) => ThunkAction = (gameId) => async (dispatch) => {
  try {
    dispatch(fetchConnectedAppDetailsRequest());
    const [error, result] = await zebe(getConnectedAppDetails(gameId));

    if (error) {
      throw new Error(error?.message);
    }

    if (result) {
      const { data } = result;
      dispatch(fetchConnectedAppDetailsSuccess(data?.data));
      return data?.data;
    }
  } catch (error) {
    dispatch(fetchConnectedAppDetailsError(error));
    console.log(error);
  }
};

const disconnectAppError = (error: ErrorType): Action => ({
  type: DISCONNECT_APP_ERROR,
  payload: {
    error,
  },
});

// Todo: define linked account transfer type
const disconnectAppSuccess = (): Action => ({
  type: DISCONNECT_APP_SUCCESS,
  payload: {},
});

const disconnectAppRequest = (): Action => ({
  type: DISCONNECT_APP_REQUEST,
  payload: {},
});

export const disconnectApp: (game: LinkedGameProps) => ThunkAction = (game) => async (dispatch) => {
  try {
    dispatch(disconnectAppRequest());
    const action = game.rewardsAppId ? revokeConnectedSdkAppAuth : revokeAuthorization;
    const { data } = await action(game.rewardsAppId ? game.rewardsAppId : game.id);

    if (!data.success) {
      throw new Error('Error when revoking authorization');
    } else {
      await dispatch(disconnectAppSuccess());
      toastSuccess(`${game.entityName} has been successfully disconnected.`);
      return data;
    }
  } catch (error) {
    dispatch(disconnectAppError(error));
    newRelicLog({
      message: String(error),
      error,
      eventName: 'app_disconnect_app_error',
      feature: FeaturesEnum.ConnectedApps,
    });
    toastError('There was an error. Please try again');
    console.log(error);
  }
};
