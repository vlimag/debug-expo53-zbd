import React, { useCallback } from 'react';
import RNRestart from 'react-native-restart';

// Components
import { GenericIssue } from '../../components/generic-issue';

// Services
import { newRelicLog, NewRelicLogLevel } from '../../services/new-relic';

// Utils
import { toastError } from '../../utils/toast';

// Hooks
import { useIntercomBubble } from '../../hooks/useIntercomBubble';

export const FingerprintIssueScreen = () => {
  useIntercomBubble(true);

  const onTryAgain = useCallback(() => {
    try {
      RNRestart.restart();
    } catch (err) {
      newRelicLog({
        message: 'Failed to restart app',
        eventName: 'app_restart_error',
        level: NewRelicLogLevel.Error,
        error: err,
      });
      toastError("We weren't able to restart the app. Please restart it manually.");
    }
  }, []);

  return (
    <GenericIssue
      buttonOnClick={onTryAgain}
      title="Device Issue Detected"
      description={
        <>
          We’re having trouble connecting to your device. Please restart the app and attempt to connect again.
          {'\n\n'}If the issue persists, consider switching to a different network, or uninstall and reinstall the ZBD
          App. Should these steps not resolve the problem, please contact customer support.
        </>
      }
      buttonLabel="Restart Now"
      buttonAtTheBottom
    />
  );
};
