import { useQuery } from 'react-query';
/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Developer Dashboard can not be copied and/or distributed
 * without the express permission of Zebedee, Inc. and its affiliates.
 */
import { useCallback, useEffect, useRef } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { useSelector } from 'react-redux';
import { ExtendedVisitorData, FingerprintJsProAgent, Tags } from '@fingerprintjs/fingerprintjs-pro-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Selectors
import { selectAccountUserId } from '../selectors/account';

// Utils
import { getAdId } from '../utils/analytics';
import { getLastFingerprint, setLastFingerprint, storeFingerprintRetry } from '../utils/fingerprint';
import { getVisitorData } from '../utils/get-visitor-data';
import { withErrorLogging } from '../utils/crash-handlers';
import { dateIsOlderThanNHours } from '../utils/datetime';
import { isBoolean } from '../utils/type';
import { queryClient } from '../utils/react-query';

// Analytics
import * as Mixpanel from '../analytics/mixpanel/service';
import { trackFingerprintFailed } from '../analytics/mixpanel/events';

// Services
import { setVisitorIdAndRequestId } from '../services/api';
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';
import CacheService from '../services/cache';

// Hooks
import { useAppDispatch } from './redux';
import { useAppsFlyerId } from './use-appsflyer-id';

// Constants
import { PLATFORM_ANDROID, PLATFORM_IOS } from '../constants/platform';
import {
  DUMMY_VISITOR_ID,
  FINGERPRINT_TRIES_ON_ERROR,
  NUMBER_OF_DAYS_TO_REFRESH_FINGERPRINT,
  VISITOR_DATA,
} from '../constants/fingerprint';
import { CONFIG_ENV } from '../config/env';
import { GET_FINGERPRINT_DATA, MAGNETO_AD_CONFIG } from '../constants/queries';
import { EventProviders } from '../constants/analytics';
import { EARN_ADS_CACHE_KEY } from '../constants/cache';
import { APP_STATE } from '../constants/appstate';

// Actions
import { setMustRetryFingerprint, setRetryingFingerprint } from '../actions/fingerprint';

// Store
import { store } from '../store';

const FingerprintClient = new FingerprintJsProAgent({
  apiKey: CONFIG_ENV.FINGERPRINT_PUBLIC_KEY,
  region: 'us',
  endpointUrl: 'https://zbdapp.zebedee.io',
  extendedResponseFormat: true,
});

const setDummyVisitorId = () => {
  setVisitorIdAndRequestId(DUMMY_VISITOR_ID, DUMMY_VISITOR_ID);
};

/**
 * This hook checks if we have a visitorId in storage and if we don't it queries fingerprint to get a visitorId.
 * It runs the query up to X times and if no visitorId can be generated, a dummy visitorId is used.
 *
 * If a dummy visitorId is generated pre-auth then platform will decide whether to allow
 * the user to login.
 * If a dummy visitorId is generated post-auth or pre-auth (and platform allowed the user to login)
 * then the app will display a "Service Interruption" banner as some requests will fail due to the
 * dummy/fake visitorId.
 *
 * This ultimately allows the user to still access their wallet in case something is wrong with Fingerprint.
 *
 * @remarks the fingerprint query also runs when the app comes back from being backgrounded, if X hours
 * have passed since the last attempt to run fingerprint.
 *
 * @ticket https://git.zebedee.team/zebedee/clients/client-tickets/-/issues/468
 */
export const useFingerprint = () => {
  const dispatch = useAppDispatch();
  const userId = useSelector(selectAccountUserId);
  const hasRepportedError = useRef(false);
  const { appsflyerId, error: appsflyerIdError } = useAppsFlyerId();
  const lastFingerprintTimeRef = useRef<Date | null>(null);

  const handleRerunFingerprint = useCallback(() => {
    // make sure this code only runs on the instance that initiated fingerprint
    if (lastFingerprintTimeRef.current) {
      // check fingerprint assuming 30 mins have gone by since last check
      const shouldRerunFingerprint = dateIsOlderThanNHours(lastFingerprintTimeRef.current, 0.5);
      if (shouldRerunFingerprint) {
        queryClient.invalidateQueries([GET_FINGERPRINT_DATA]);
      }
    }
  }, []);

  const handleAppStateChange = useCallback(
    async (state: AppStateStatus) => state === APP_STATE.ACTIVE && handleRerunFingerprint(),
    [handleRerunFingerprint]
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => subscription && subscription.remove?.();
  }, [handleAppStateChange]);

  const getMustRetryFingerpring = () => store.getState().fingerprint.mustRetryFingerprint;

  const getFingerprintData = async (tags: Tags): Promise<ExtendedVisitorData> => {
    try {
      const data = await FingerprintClient.getVisitorData(tags, userId);
      await setLastFingerprint(new Date().toISOString());
      // user retried fingerprint, store attempt as they can only do it 3 times every 24h
      if (getMustRetryFingerpring()) {
        await storeFingerprintRetry();
      }
      return data as ExtendedVisitorData;
    } catch (err) {
      if (!hasRepportedError.current) {
        hasRepportedError.current = true;
        newRelicLog({
          eventName: 'app_get_fingerprint_error',
          message: 'Error getting fingerprint data',
          error: err,
          level: NewRelicLogLevel.Error,
        });
        trackFingerprintFailed({
          response_message: String(err),
          analyticsTargets: [EventProviders.MixPanel, EventProviders.NewRelic],
        });
      }
      throw err;
    }
  };

  const initFingerprint = async () => {
    return withErrorLogging(async () => {
      try {
        const previousFingerprint = await getLastFingerprint();
        // this visitorId could be manipulated but platform will validate it, and so will magneto
        const { visitorId, vendorRequestId } = await getVisitorData();
        // if we must retry fingerprint (due to us flagging the user due to vpn usage) then we don't go into this code block
        if (previousFingerprint && visitorId && !getMustRetryFingerpring()) {
          const lastFetchedDate = new Date(previousFingerprint);
          const differenceInDays = (Date.now() - lastFetchedDate.getTime()) / (1000 * 60 * 60 * 24);
          if (differenceInDays <= NUMBER_OF_DAYS_TO_REFRESH_FINGERPRINT) {
            try {
              Mixpanel.registerSuperProp('visitorId', visitorId);
              Mixpanel.setProfileProps({
                visitorId,
              });
            } catch (err) {
              newRelicLog({ message: 'Error registering visitorId super prop in initFingerprint', error: err });
            }
            setVisitorIdAndRequestId(visitorId, vendorRequestId);
            return;
          }
        }

        const adId = await getAdId();
        const distinctId = await Mixpanel.getMixpanel().getDistinctId();

        const tags = {
          mixpanel_distinct_id: distinctId,
          appsflyer_id: appsflyerId,
          gaid: Platform.OS === PLATFORM_ANDROID ? adId : '',
          idfa: Platform.OS === PLATFORM_IOS ? adId : '',
          action: 'app_launch',
          signal_type: 'mobile',
        } as Tags;
        return tags;
      } catch (err) {
        console.log('Error on initFingerprint === ', err);
      }
    }, 'initFingerprint')();
  };

  const storeFingerprintData = async (visitorData: ExtendedVisitorData) => {
    return withErrorLogging(async () => {
      const { visitorId, requestId: vendorRequestId, ip: ipAddress } = visitorData;

      if (visitorId) {
        setVisitorIdAndRequestId(visitorId, vendorRequestId);
        Mixpanel.registerSuperProp('visitorId', visitorId);
        Mixpanel.setProfileProps({
          visitorId,
        });
        try {
          await AsyncStorage.setItem(
            VISITOR_DATA,
            JSON.stringify({
              visitorId,
              vendorRequestId,
              ipAddress,
              timestamp: new Date().toISOString(),
            })
          );
        } catch (err) {
          // this error does not prevent the app from working
          newRelicLog({
            message: 'Failed to store visitorId in async storage',
            eventName: 'app_visitor_id_storage_error',
            level: NewRelicLogLevel.Error,
            error: err,
          });
        }

        // invalidate useAds query so we hit magneto again
        if (getMustRetryFingerpring()) {
          dispatch(setMustRetryFingerprint(false));
          await CacheService.invalidateCache(EARN_ADS_CACHE_KEY);
          queryClient.invalidateQueries([MAGNETO_AD_CONFIG]);
        }
        return visitorId;
      }
    }, 'storeFingerprintData')();
  };

  const {
    data,
    isLoading,
    error,
    isError,
    refetch: rerunInit,
    isRefetching, // to use if needed when rerunInit gets called (isLoading will be false)
  } = useQuery({
    queryKey: [GET_FINGERPRINT_DATA],
    queryFn: async () => {
      lastFingerprintTimeRef.current = new Date();
      const tags = await initFingerprint();
      // means we should fetch fingerprint data
      if (tags) {
        const visitorData = await getFingerprintData(tags);
        const visitorId = await storeFingerprintData(visitorData);
        if (!visitorId) {
          // we dont have a visitorId
          console.log('No visitorId');
          setDummyVisitorId();
          return true;
        }
      }
      // do have a visitorId
      return false;
    },
    onError: () => {
      dispatch(setRetryingFingerprint(false));
      setDummyVisitorId();
    },
    onSuccess: () => {
      dispatch(setRetryingFingerprint(false));
    },
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: FINGERPRINT_TRIES_ON_ERROR,
    retryDelay: 1500,
    /**
     * this prevents this query from ever running again until the app is restarted
     * which allows us to re-use this hook anywhere in the code, otherwise on hook mount
     * if 5 mins (default cache) had passed this query would run again
     */
    cacheTime: Infinity,
    enabled: !!appsflyerId || !!appsflyerIdError,
  });

  return {
    data,
    isDummyFingerprint: isLoading ? null : data ?? true,
    isLoadingFingerprint: !isBoolean(data) && !isError ? true : isLoading,
    isErrorFingerprint: isError,
    errorFingerprint: error,
    reloadFingerprint: rerunInit,
    isRefetchingFingerprint: isRefetching,
  };
};
