import React, { useCallback, useEffect, useState } from 'react';
import { Linking, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

// Actions
import { executeDeeplinkAction } from '../../actions/deeplinking';

// Utis
import { navigate } from '../../router/navigation-service';
import { withErrorLogging } from '../../utils/crash-handlers';

// Services
import { handleNavigateToPolls, linkHandler } from '../../services/deeplink';
import { launchAdjoePlaytime } from '../../services/adjoe';

// Constants
import { ADJOE_DEEPLINK, ARCADE_DEEPLINK, BITLABS_DEEPLINK, DAILY_QUEST_DEEPLINK } from '../../constants/deeplinking';
import { BITLABS_ROUTE, GAMING_ROUTE } from '../../constants/routes';
import { ADGATE_TYPE, ADJOE_TYPE, BITLABS_TYPE, POLL_TYPE, TIMER_HANDLE_DEEP_LINKING } from '../../constants/earn';
import { PLATFORM_ANDROID } from '../../constants/platform';

// Hooks
import { useAdgate } from '../useAdgate';
import { useAppDispatch } from '../redux';
import { usePreferences } from '../query/usePreferences';
import { AdsConfig } from '../../types/api';

export const useDeepLinking = ({
  route,
  navigation,
  adsConfig,
}: {
  route: any;
  navigation: any;
  adsConfig: AdsConfig;
}) => {
  const [deeplink, setDeeplink] = useState(null);
  const { launchAdgate } = useAdgate();
  const dispatch = useAppDispatch();
  const { preferences } = usePreferences();
  const { params } = route;
  const { deeplink: deeplinkParam } = params || {};

  const handleDeeplinking = async () => {
    setTimeout(async () => {
      dispatch(executeDeeplinkAction());
    }, TIMER_HANDLE_DEEP_LINKING);
  };

  useEffect(() => {
    const handleUrlEvent = (data) => {
      linkHandler(data.url);
    };

    handleDeeplinking();
    const subscription = Linking.addEventListener('url', handleUrlEvent);
    return () => subscription && subscription.remove();
  }, []);
  useFocusEffect(
    React.useCallback(() => {
      if (deeplinkParam) {
        setDeeplink(deeplinkParam);
        navigation?.setParams({
          deeplink: null,
        });
      }
    }, [deeplinkParam])
  );
  const findEarnAvailable = useCallback(
    withErrorLogging((option) => {
      return Object.values(adsConfig).some((value) => value === option);
    }, 'findEarnAvailable'),
    [adsConfig]
  );

  useEffect(() => {
    if (deeplink && adsConfig) {
      if (deeplink === ADJOE_DEEPLINK && findEarnAvailable(ADJOE_TYPE)) {
        Platform.OS === PLATFORM_ANDROID
          ? launchAdjoePlaytime({ location: 'Deeplink' })
          : console.log('Not available on IOS');
      }

      if (deeplink === BITLABS_DEEPLINK && findEarnAvailable(BITLABS_TYPE)) {
        navigate(BITLABS_ROUTE);
      }
      if (deeplink === DAILY_QUEST_DEEPLINK && findEarnAvailable(POLL_TYPE)) {
        handleNavigateToPolls();
      }

      if (deeplink === ARCADE_DEEPLINK && findEarnAvailable(ADGATE_TYPE)) {
        Platform.OS === PLATFORM_ANDROID ? navigate(GAMING_ROUTE) : launchAdgate();
      }

      setDeeplink(null);
    }
  }, [deeplink, adsConfig, preferences]);
  return {
    setDeeplink,
  };
};
