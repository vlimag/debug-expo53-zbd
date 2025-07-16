import { useCallback } from 'react';
import { useSelector } from 'react-redux';

// Utils
import { formatAdjoeBday } from '../utils/datetime';
import { useBirthday } from './query/useBirthday';

// Services
import { initiateAdjoe } from '../services/adjoe';

// Selectors
import { selectUser } from '../selectors/account';
import { usePreferences } from './query/usePreferences';

let hasInitialised = false;

export const useInitAdjoe = ({ location }: { location: string }) => {
  const userData = useSelector(selectUser);
  const { preferences, isLoading: isLoadingPreferences } = usePreferences();
  const { data: dob } = useBirthday();
  const initAdJoe = useCallback(async () => {
    if (userData?.id && !hasInitialised && !isLoadingPreferences) {
      const onSuccessCallback = () => {
        hasInitialised = true;
      };
      await initiateAdjoe({
        userData: { ...userData, birthday: formatAdjoeBday(dob), gender: preferences?.gender || 'unknown' },
        onSuccessCallback,
        initPlayTimeLocation: location,
      });
    }
  }, [userData, dob, isLoadingPreferences]);
  return initAdJoe;
};
