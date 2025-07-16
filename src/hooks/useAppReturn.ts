import { useState, useEffect, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { APP_STATE } from '../constants/appstate';

export const useAppReturn = ({
  onForeground,
  onActive,
}: {
  onForeground?: () => void;
  onActive?: () => void;
} = {}) => {
  const [appState, setAppState] = useState(AppState.currentState);
  const [onActiveFinished, setOnActiveFinished] = useState(false);
  const handleIsAppActive = useCallback(async () => {
    await onActive?.();
    setOnActiveFinished(true);
  }, [onActive]);
  const handleAppStateChange = useCallback(
    async (nextAppState: AppStateStatus) => {
      if (nextAppState === APP_STATE.ACTIVE) handleIsAppActive();
      setAppState((currentAppState) => {
        if ([APP_STATE.INACTIVE, APP_STATE.BACKGROUND].includes(currentAppState) && nextAppState === APP_STATE.ACTIVE) {
          onForeground?.();
          return nextAppState;
        }

        return currentAppState;
      });
    },
    [onForeground, onActive]
  );

  useEffect(() => {
    if (AppState.currentState === APP_STATE.ACTIVE) handleIsAppActive();
    const subscription = AppState?.addEventListener?.('change', handleAppStateChange);
    return () => subscription?.remove?.();
  }, [handleAppStateChange, handleIsAppActive]);
  return { appState, onActiveFinished };
};
