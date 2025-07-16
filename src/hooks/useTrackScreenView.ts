import { useEffect } from 'react';
import { useNavigationState } from '@react-navigation/native';
import { newRelicLog } from '../services/new-relic';

export const useTrackScreenViews = () => {
  const navigationState = useNavigationState((state) => state);

  useEffect(() => {
    if (!navigationState) return;

    const currentRoute = navigationState.routes[navigationState.index];
    const screenName = currentRoute?.name;

    if (screenName)
      newRelicLog({
        message: `Zbd App Screen View: ${screenName}`,
        eventName: 'app_screen_view',
        event: 'zbd-app-screen-view',
        screen: screenName,
      });
  }, [navigationState]);
};
