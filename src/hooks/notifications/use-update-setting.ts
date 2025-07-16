import { useEffect } from 'react';

// Hooks
import { usePreferences } from '../query/usePreferences';

// Utils
import { toastError } from '../../utils/toast';
import { GENERIC_TOAST_ERROR_MESSAGE } from '../../constants/messages';
import { PushNotificationsTypesPut } from '../../constants/settings';

export const useUpdateNotificationsSetting = () => {
  const { updateUserPreferences, isError } = usePreferences();

  const updateNotificationsSetting = (setting: string, value: boolean) => {
    // update Magneto user preferences
    // @ts-ignore
    updateUserPreferences({
      [PushNotificationsTypesPut[setting]]: value,
    });
  };

  // show toast error message if updating magneto fails
  useEffect(() => {
    if (isError) {
      toastError(GENERIC_TOAST_ERROR_MESSAGE);
    }
  }, [isError]);
  return {
    updateNotificationsSetting,
    isErrorUpdating: isError,
  };
};
