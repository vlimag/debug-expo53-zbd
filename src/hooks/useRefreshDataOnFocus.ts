/* eslint-disable operator-assignment */
import { useCallback, useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';

// Hooks
import { useAds } from './query/useAds';
import { useAppsFlyerId } from './use-appsflyer-id';
import { useAppDispatch } from './redux';
import { usePromos } from './query/usePromos';

// Constants
import { POLL_TYPE } from '../constants/earn';
import { APP_STATE } from '../constants/appstate';

// Actions
import { fetchPollConfig, fetchTodaysPoll } from '../actions/polls';

// Utils
import { getAdId } from '../utils/analytics';
import { isOlderThanMinutes } from '../utils/datetime';
import { invalidateContestQueries } from '../utils/contests';

export const useRefreshDataOnFocus = () => {
  const { refetch: refetchPromos } = usePromos();
  const { data: adsConfig } = useAds();
  const dispatch = useAppDispatch();
  const { appsflyerId } = useAppsFlyerId();
  const lastFetchedTimeRef = useRef({
    promos: new Date(),
    contests: new Date(),
    polls: new Date(),
  });

  const handleRefetchPromos = useCallback(() => {
    const lastRefetchPromosTime = lastFetchedTimeRef.current.promos;
    if (isOlderThanMinutes(lastRefetchPromosTime.toString(), 60)) {
      refetchPromos();
      lastFetchedTimeRef.current.promos = new Date();
    }
  }, [refetchPromos]);

  const fetchPolls = useCallback(async () => {
    const advertiserId = await getAdId();
    dispatch(fetchPollConfig());
    dispatch(
      fetchTodaysPoll({
        advertiser_id: advertiserId,
        appsflyer_id: appsflyerId,
      })
    );
  }, []);

  const handleRefetchContest = useCallback(() => {
    const lastRefetchContestTime = lastFetchedTimeRef.current.contests;
    if (isOlderThanMinutes(lastRefetchContestTime.toString(), 60)) {
      invalidateContestQueries();
      lastFetchedTimeRef.current.contests = new Date();
    }
  }, []);

  const handleRefetchPolls = useCallback(() => {
    const shouldFetchPolls =
      (adsConfig?.earn ?? []).concat(adsConfig?.arcade ?? []).find((item) => item.offerwall === POLL_TYPE) &&
      appsflyerId;
    if (shouldFetchPolls) {
      const lastActiveDay = lastFetchedTimeRef.current.polls.getUTCDay();
      const currentDay = new Date().getUTCDay();
      if (lastActiveDay !== currentDay) {
        lastFetchedTimeRef.current.polls = new Date();
        fetchPolls();
      }
    }
  }, [fetchPolls, adsConfig, appsflyerId]);

  const handleActiveAppState = useCallback(() => {
    handleRefetchPolls();
    handleRefetchPromos();
    handleRefetchContest();
  }, [handleRefetchPolls, handleRefetchPromos, handleRefetchContest]);

  const handleAppStateChange = useCallback(
    async (state: AppStateStatus) => state === APP_STATE.ACTIVE && handleActiveAppState(),
    [handleActiveAppState]
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => subscription && subscription.remove?.();
  }, [handleAppStateChange]);
};
