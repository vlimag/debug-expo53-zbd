/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { createAction } from '@reduxjs/toolkit';
import { zebe } from '../utils/zebe';

// Constants
import {
  FETCH_FEATURED_GAMES_ERROR,
  FETCH_FEATURED_GAMES_REQUEST,
  FETCH_FEATURED_GAMES_SUCCESS,
  FETCH_ALL_GAMES_ERROR,
  FETCH_ALL_GAMES_REQUEST,
  FETCH_ALL_GAMES_SUCCESS,
  FETCH_PROMO_BANNERS_SUCCESS,
  FETCH_BLOG_SUCCESS,
  FETCH_FEATURED_GAMES_EARN_SUCCESS,
  FETCH_FEATURED_GAMES_EARN_ERROR,
  FETCH_FEATURED_GAMES_EARN_REQUEST,
  FETCH_BLOG_ERROR,
  FETCH_BLOG_REQUEST,
  SHOW_REDIRECTION_ACTION,
  CLOSE_REDIRECTION_ACTION,
} from '../constants/actions';
import { CONFIG_ENV } from '../config/env';
import { BLOG_CACHE_KEY } from '../constants/cache';

// Types
import type { Action, ThunkAction, Dispatch, GetState } from '../types/redux';
import type { ErrorType } from '../types/error';

// Services & Utils
import { equalStringifiedObject } from '../utils/objects';
import { getHubDBTable } from '../services/api';
import CacheService from '../services/cache';
import { getFeaturedByZbdCacheKey } from '../utils/cache';

export const showRedirection = createAction(SHOW_REDIRECTION_ACTION);

export const closeRedirection = createAction(CLOSE_REDIRECTION_ACTION);

const fetchFeaturedGamesError = (error: ErrorType): Action => ({
  type: FETCH_FEATURED_GAMES_ERROR,
  payload: {
    error,
  },
});

const fetchFeaturedGamesRequest = (): Action => ({
  type: FETCH_FEATURED_GAMES_REQUEST,
  payload: {},
});

const fetchFeaturedGamesSuccess = (data: Record<string, any>): Action => ({
  type: FETCH_FEATURED_GAMES_SUCCESS,
  payload: {
    data,
  },
});

const fetchFeaturedGamesEarnRequest = (): Action => ({
  type: FETCH_FEATURED_GAMES_EARN_REQUEST,
  payload: {},
});

const fetchFeaturedGamesEarnSuccess = (data: Record<string, any>): Action => ({
  type: FETCH_FEATURED_GAMES_EARN_SUCCESS,
  payload: {
    data,
  },
});

const fetchFeaturedGamesEarnError = (error: ErrorType): Action => ({
  type: FETCH_FEATURED_GAMES_EARN_ERROR,
  payload: {
    error,
  },
});

const processFeaturedGames = async (
  dispatch: Dispatch,
  onRequest: () => Action,
  onSuccess: (data: any) => Action,
  onError: (error: any) => Action,
  hubdbTable: string
) => {
  const cacheKey = getFeaturedByZbdCacheKey(hubdbTable);
  const adsDataOnCache = await CacheService.getValue(cacheKey);
  const shouldRefetch = await CacheService.isOlderThanDays(cacheKey, 1);
  const usingCacheData = adsDataOnCache && !shouldRefetch;

  !usingCacheData && dispatch(onRequest());
  const [err, result] = usingCacheData
    ? [null, { data: { data: adsDataOnCache } }]
    : await zebe(getHubDBTable(hubdbTable));

  if (err) {
    dispatch(onError(err));
    console.log('Error fetching Featured Games:', err);
  }

  if (result) {
    !usingCacheData && CacheService.setValue(cacheKey, result.data.data);
    dispatch(onSuccess(usingCacheData ? adsDataOnCache : result.data.data));
    return result;
  }

  return null;
};

export const fetchFeaturedGames = (): ThunkAction => async (dispatch: Dispatch) =>
  processFeaturedGames(
    dispatch,
    fetchFeaturedGamesRequest,
    fetchFeaturedGamesSuccess,
    fetchFeaturedGamesError,
    CONFIG_ENV.HUB_DB_DISCOVER_BITCOIN_GAMES_ID
  );

export const fetchFeaturedEarnGames = (): ThunkAction => async (dispatch: Dispatch) =>
  processFeaturedGames(
    dispatch,
    fetchFeaturedGamesEarnRequest,
    fetchFeaturedGamesEarnSuccess,
    fetchFeaturedGamesEarnError,
    CONFIG_ENV.HUB_DB_EARN_TAB
  );

const fetchPromoBannersSuccess = (data: Record<string, any>): Action => ({
  type: FETCH_PROMO_BANNERS_SUCCESS,
  payload: {
    data,
  },
});

const fetchBlogSuccess = (data: Record<string, any>): Action => ({
  type: FETCH_BLOG_SUCCESS,
  payload: {
    data,
  },
});
const fetchBlogRequest = (): Action => ({
  type: FETCH_BLOG_REQUEST,
  payload: {},
});

const fetchBlogError = (error: ErrorType): Action => ({
  type: FETCH_BLOG_ERROR,
  payload: { error },
});

export const fetchBlog = (): ThunkAction => async (dispatch: Dispatch) => {
  const adsDataOnCache = await CacheService.getValue(BLOG_CACHE_KEY);
  const shouldRefetch = await CacheService.isOlderThanDays(BLOG_CACHE_KEY, 1);
  const usingCacheData = adsDataOnCache && !shouldRefetch;

  !usingCacheData && dispatch(fetchBlogRequest());
  const [err, result] = usingCacheData
    ? [null, { data: { data: adsDataOnCache } }]
    : await zebe(getHubDBTable(CONFIG_ENV.HUB_DB_BLOG));
  if (err) {
    dispatch(fetchBlogError(err));
    console.log('Failed to fetch Blog');
  }
  if (result?.data?.data) {
    !usingCacheData && CacheService.setValue(BLOG_CACHE_KEY, result.data.data);
    dispatch(fetchBlogSuccess(usingCacheData ? adsDataOnCache : result.data.data));
  }
};

export const fetchPromoBanners = (): ThunkAction => async (dispatch: Dispatch) => {
  const [err, result] = await zebe(getHubDBTable(CONFIG_ENV.HUB_DB_DISCOVER_PROMO_ID));
  if (err) console.log('Failed to fetch Promotion banners');
  if (result?.data?.data) dispatch(fetchPromoBannersSuccess(result.data.data));
};

const fetchAllGamesError = (error: ErrorType): Action => ({
  type: FETCH_ALL_GAMES_ERROR,
  payload: {
    error,
  },
});

const fetchAllGamesRequest = (): Action => ({
  type: FETCH_ALL_GAMES_REQUEST,
  payload: {},
});

const fetchAllGamesSuccess = (data: Record<string, any>): Action => ({
  type: FETCH_ALL_GAMES_SUCCESS,
  payload: {
    data,
  },
});

export const fetchAllGames = (): ThunkAction => async (dispatch: Dispatch, getState: GetState) => {
  dispatch(fetchAllGamesRequest());
  const [err, result] = await zebe(getHubDBTable(CONFIG_ENV.HUB_DB_ALL_APPS));

  if (err) {
    dispatch(fetchAllGamesError(err));
    console.log('Error Fetching All Games:', err);
  }

  if (result) {
    const { games } = getState();
    !equalStringifiedObject(
      games?.all?.map((rs) => rs.id),
      result.data?.data?.map((rs) => rs.id)
    ) && dispatch(fetchAllGamesSuccess(result.data?.data));
    return result.data?.data;
  }

  return null;
};
