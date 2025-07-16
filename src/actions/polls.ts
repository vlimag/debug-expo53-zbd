/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import { Platform } from 'react-native';

// Utils
import { zebe } from '../utils/zebe';
import { toastError, toastSuccess } from '../utils/toast';
import { trackSubmitPoll } from '../analytics/mixpanel/events';
import { getVisitorData } from '../utils/get-visitor-data';

// Services
import { claimPoll, getPollConfig, getPollResults, getPollStatus, getTodaysPoll, postPoll } from '../services/api';

// Constants
import {
  SET_POLL_CONFIG,
  SET_TODAYS_POLL,
  SET_POLL_RESULTS,
  SET_POLL_STATUS,
  FETCHING_TODAYS_POLL,
  SET_TODAYS_POLL_ERORR,
} from '../constants/actions';
// Types
import type { Action, ThunkAction } from '../types/redux';
import CacheService from '../services/cache';
import { POLLS_CONFIG_CACHE_KEY, POLLS_STATUS_CACHE_KEY } from '../constants/cache';

const setTodaysPoll = (data: { id: string }): Action => ({
  type: SET_TODAYS_POLL,
  payload: data,
});

const setTodaysPollError = (error: unknown): Action => ({
  type: SET_TODAYS_POLL_ERORR,
  payload: { error },
});

const setPollConfig = (data: Record<string, any>): Action => ({
  type: SET_POLL_CONFIG,
  payload: data,
});

const setPollResults = (data: Array<Record<string, any>>): Action => ({
  type: SET_POLL_RESULTS,
  payload: data,
});

const setPollStatus = (data: Record<string, any>): Action => ({
  type: SET_POLL_STATUS,
  payload: data,
});

export const fetchingTodaysPoll = (data): Action => ({
  type: FETCHING_TODAYS_POLL,
  payload: data,
});

// For poll status - we will be caching for every 40 min
// in order to avoid calling on every app open.
// This cache should be invalidated once user presses the poll card
// to show the poll screen.
export const fetchPollStatus =
  (
    {
      questionId,
      bypassCache,
    }: {
      questionId: string;
      bypassCache?: boolean;
    } = { questionId: '', bypassCache: false }
  ): ThunkAction =>
  async (dispatch) => {
    const shouldFetch = await CacheService.isOlderThanMinutes(POLLS_STATUS_CACHE_KEY, 40);
    const cachedPollStatus = await CacheService.getValue(POLLS_STATUS_CACHE_KEY);
    let pollStatus: {
      id?: string;
      claimed?: string;
      hasAnsweredPoll?: string;
      answer_choice?: string;
      amount?: string;
      canClaim?: string;
    } = {};
    if (!shouldFetch && cachedPollStatus && !bypassCache) {
      pollStatus = cachedPollStatus;
    } else {
      const [error, result] = await zebe(getPollStatus(questionId));
      if (result) {
        pollStatus = result.data?.data || {};
        CacheService.setValue(POLLS_STATUS_CACHE_KEY, pollStatus);
      }
      if (error) {
        console.log('Failed to check polls status');
      }
    }
    if (pollStatus.id) {
      const { id, claimed, hasAnsweredPoll, answer_choice: answerChoice, amount, canClaim } = pollStatus || {};
      await dispatch(
        setPollStatus({
          id: questionId,
          resultId: id,
          claimed,
          amount,
          status: hasAnsweredPoll,
          answer: !Number.isNaN(answerChoice) ? answerChoice : undefined,
          canClaim,
        })
      );
    }
  };

export const fetchTodaysPoll =
  (params = {}): ThunkAction =>
  async (dispatch) => {
    try {
      dispatch(fetchingTodaysPoll(true));

      const [err, res] = await zebe(getTodaysPoll(params));
      if (err) {
        dispatch(setTodaysPollError(err));
        console.log('Failed to get todays poll', err);
        return;
      }
      if (res?.data?.data) {
        dispatch(fetchPollStatus({ questionId: res.data.data.id, bypassCache: true }));
        dispatch(setTodaysPoll(res.data.data));
      }

      dispatch(fetchingTodaysPoll(false));
    } catch (err) {
      dispatch(setTodaysPollError(err));
      console.log('Failed to get todays poll', err);
    }
  };

export const fetchPollConfig = (): ThunkAction => async (dispatch) => {
  const shouldFetch = await CacheService.isOlderThanToday(POLLS_CONFIG_CACHE_KEY);
  const cachedPollConfig = await CacheService.getValue(POLLS_CONFIG_CACHE_KEY);

  if (!shouldFetch && cachedPollConfig) return cachedPollConfig;
  const [err, res] = await zebe(getPollConfig());
  if (err) console.log('Failed to get poll configuration');
  if (res?.data?.data) {
    CacheService.setValue(POLLS_CONFIG_CACHE_KEY, res.data.data);
    dispatch(setPollConfig(res.data.data));
  }
};

// This one doesnt need to be cached as
// thats called in specific scenarions only
export const fetchPollResults =
  (id: string): ThunkAction =>
  async (dispatch) => {
    const { visitorId } = await getVisitorData();
    const [err, res] = await zebe(
      getPollResults({
        id,
        visitor_id: visitorId,
      })
    );
    if (err) console.log('Failed to get poll results');
    if (res?.data?.data) dispatch(setPollResults(res.data.data));
  };

export const submitPollResult =
  ({ pollQuestionId, answer, fullAnswer, question, appsflyerId, advertiserId, visitorId, streakCount }): ThunkAction =>
  async (dispatch) => {
    const [err, res] = await zebe(
      postPoll({
        pollQuestionId,
        answer,
        appsflyerId,
        advertiserId,
        visitorId,
        platform: Platform.OS,
      })
    );
    if (err) toastError(err.message);
    if (res.status === 400) toastError('You have already submitted a response');

    if (res.data.data) {
      trackSubmitPoll({
        question,
        answer: fullAnswer,
        payout_amount: res.data.data.amount || 0,
        streak_count: streakCount,
      });
      dispatch(fetchPollResults(pollQuestionId));
      setTimeout(() => dispatch(fetchPollStatus({ questionId: pollQuestionId })), 300);
      return res.data.data;
    }
  };

export const claimPollResult =
  ({ pollResultId, pollQuestionId, appsflyerId, advertiserId, visitorId, payoutAmount }): ThunkAction =>
  async (dispatch) => {
    const [err, res] = await zebe(
      claimPoll({
        pollResultId,
        pollQuestionId,
        appsflyerId,
        advertiserId,
        visitorId,
      })
    );
    if (err) toastError(err.message || 'Failed to claim poll');
    if (res?.status === 400) toastError('You have already claimed this reward');

    if (res?.data?.data) {
      toastSuccess(`You claimed ${payoutAmount} sats!`);
      dispatch(fetchPollResults(pollQuestionId));
      dispatch(fetchPollStatus({ questionId: pollQuestionId, bypassCache: true }));
      dispatch(
        fetchTodaysPoll({
          advertiser_id: advertiserId,
          appsflyer_id: appsflyerId,
        })
      );
      return res.data.data;
    }
  };
