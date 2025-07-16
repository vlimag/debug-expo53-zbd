import Intercom, { IntercomEvents, Visibility } from '@intercom/intercom-react-native';
import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { EmitterSubscription } from 'react-native';

// Hooks
import { useIntercom } from './useIntercom';

// Selectors
import { selectAccountUserId } from '../selectors/account';

// Services
import { newRelicLog, NewRelicLogLevel } from '../services/new-relic';

export const useIntercomBubble = (enabled = false) => {
  const userId = useSelector(selectAccountUserId);

  const { initUserIntercom } = useIntercom();

  const countListener = useRef<EmitterSubscription | null>(null);

  // Init Intercom
  const initIntercom = async () => {
    try {
      if (userId) await initUserIntercom();
      Intercom.setLauncherVisibility(Visibility.VISIBLE);
      countListener.current = Intercom.addEventListener(IntercomEvents.IntercomUnreadCountDidChange, () => {});
    } catch (err) {
      newRelicLog({
        message: 'Error on Intercom initialization',
        eventName: 'app_intercom_init_error',
        level: NewRelicLogLevel.Error,
        error: err,
      });
    }
  };

  useEffect(() => {
    if (enabled) {
      initIntercom();
      return () => {
        if (countListener.current) countListener.current?.remove();
        Intercom.setLauncherVisibility(Visibility.GONE);
      };
    }
  }, [userId]);
};
