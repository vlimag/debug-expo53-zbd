/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import {
  FETCH_ALL_GAMES_SUCCESS,
  FETCH_FEATURED_GAMES_SUCCESS,
  FETCH_FEATURED_GAMES_ERROR,
  FETCH_ALL_GAMES_ERROR,
  FETCH_PROMO_BANNERS_SUCCESS,
  FETCH_BLOG_SUCCESS,
  FETCH_FEATURED_GAMES_EARN_SUCCESS,
  FETCH_FEATURED_GAMES_EARN_ERROR,
  FETCH_BLOG_ERROR,
  FETCH_FEATURED_GAMES_REQUEST,
  FETCH_FEATURED_GAMES_EARN_REQUEST,
  FETCH_BLOG_REQUEST,
  SHOW_REDIRECTION_ACTION,
  CLOSE_REDIRECTION_ACTION,
} from '../constants/actions';
import type { Action } from '../types/redux';
import { GamesRootType } from '../types/games';

export const initialState: GamesRootType = {
  all: null,
  featured: null,
  featuredError: null,
  featuredLoading: false,
  featuredEarn: null,
  promoBanner: null,
  blog: null,
  blogError: null,
  blogLoading: false,
  subsection: null,
  subsectionLoading: true,
  allLoading: true,
  featuredEarnLoading: false,
  redirection: {
    startedAt: null,
    data: null,
  },
  featuredEarnError: null,
};

export const gamesReducer = (state: Record<string, any> = initialState, action: Action): Record<string, any> => {
  switch (action.type) {
    case FETCH_ALL_GAMES_SUCCESS:
      return { ...state, all: action.payload.data, allLoading: false };

    // games
    case FETCH_FEATURED_GAMES_REQUEST:
      return { ...state, featuredLoading: true };

    case FETCH_FEATURED_GAMES_SUCCESS:
      return { ...state, featured: action.payload.data, featuredLoading: false };

    case FETCH_FEATURED_GAMES_ERROR:
      return { ...state, featuredError: action.payload.error, error: action.payload.error, featuredLoading: false };
    // end games

    // earn games
    case FETCH_FEATURED_GAMES_EARN_REQUEST:
      return { ...state, featuredEarnLoading: true };

    case FETCH_FEATURED_GAMES_EARN_SUCCESS:
      return { ...state, featuredEarnError: null, featuredEarn: action.payload.data, featuredEarnLoading: false };

    case FETCH_FEATURED_GAMES_EARN_ERROR:
      return { ...state, featuredEarnError: action.payload.error, featuredEarnLoading: false };
    // end earn games

    case FETCH_PROMO_BANNERS_SUCCESS:
      return { ...state, promoBanners: action.payload.data };

    // blog
    case FETCH_BLOG_REQUEST: {
      return { ...state, blogLoading: true };
    }
    case FETCH_BLOG_SUCCESS:
      return { ...state, blog: action.payload.data, blogLoading: false };

    case FETCH_BLOG_ERROR:
      return { ...state, blogError: action.payload.error, blogLoading: false };
    // end blog

    case FETCH_ALL_GAMES_ERROR:
      return { ...state, error: action.payload.error };

    case SHOW_REDIRECTION_ACTION:
      return {
        ...state,
        redirection: {
          startedAt: Date.now(),
          data: {
            url: action.payload.url,
            title: action.payload.title,
          },
        },
      };

    case CLOSE_REDIRECTION_ACTION:
      return {
        ...state,
        redirection: {
          startedAt: null,
          data: null,
        },
      };

    default:
      return state;
  }
};
