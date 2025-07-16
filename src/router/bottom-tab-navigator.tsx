/**
 * Learn more about createBottomTabNavigator:
 * https://reactnavigation.org/docs/bottom-tab-navigator
 */
import React, { useCallback, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';

// Selectors
import { useNavigationState } from '@react-navigation/native';
import { selectAccountUserId } from '../selectors/account';

// Hooks
import useInitialSetup from '../hooks/earn-screen/useInitialSetup';
import { useOnboarding } from '../hooks/useOnboarding';
import { useAppDispatch } from '../hooks/redux';

// Screens
import * as screens from '../screens';
import { OnboardingScreen } from '../screens';

// Constants
import * as routes from '../constants/routes';
import { isAndroid } from '../constants/is-platform';

// Components
import { CustomTabBar } from './tab-bar';

// Utils
import { getRouteName } from '../utils/notification';

// Actions
import { setBottomNavRouteName } from '../actions/events';

const BottomTab = createBottomTabNavigator();

export const BottomTabNavigator = () => {
  const dispatch = useAppDispatch();
  const { showOnboarding, onOnboardingFinished, refetch, trackOnboarding } = useOnboarding();
  const userId = useSelector(selectAccountUserId);
  const navigationState = useNavigationState((state) => state);
  useInitialSetup();

  const handleScreenChange = useCallback(
    async (state) => {
      const screenName = getRouteName(state);
      /**
       * HOME is the name of the screen that renders the bottom tab navigator.
       * thus the first value of "screenName" is HOME, however that isn't very useful to us so we skip
       * updating the global state initially (it gets initialised with the correct screen name).
       */
      if (screenName !== routes.BOTTOM_NAV_ROUTE_NAME) {
        dispatch(setBottomNavRouteName(screenName));
      }
    },
    [navigationState]
  );

  useEffect(() => {
    handleScreenChange(navigationState);
  }, [navigationState]);

  useEffect(() => {
    if (userId) refetch();
  }, [userId]);

  if (showOnboarding)
    return <OnboardingScreen trackOnboarding={trackOnboarding} onOnboardingFinished={onOnboardingFinished} />;

  if (showOnboarding === null) return null;

  return (
    <BottomTab.Navigator
      id={undefined}
      initialRouteName={routes.INITIAL_ROUTE_BOTTOM_NAV}
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
      key={'bottom-tab-navigator-key'}
    >
      <BottomTab.Screen options={{ lazy: false }} name={routes.HOME_TAB_ROUTE} component={screens.HomeTabScreen} />
      <BottomTab.Screen name={routes.EARN_ROUTE} component={screens.EarnScreen} />
      <BottomTab.Screen
        options={{ lazy: isAndroid ? true : false }}
        name={routes.GAMING_ROUTE}
        component={screens.Games}
      />
      <BottomTab.Screen name={routes.QUESTS_TAB_ROUTE} component={screens.QuestsTab} />
      <BottomTab.Screen name={routes.WALLET_ROUTE} component={screens.WalletScreen} />
    </BottomTab.Navigator>
  );
};
