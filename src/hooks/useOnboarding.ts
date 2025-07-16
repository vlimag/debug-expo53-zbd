import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { useEffect, useState } from 'react';

// Selectors
import { selectAccountCreatedAt, selectUserEmail, selectUserFullname } from '../selectors/account';

// Utils
import { userHasFullName } from '../utils/userHasFullName';
import { removeE2EBdayEnabled, shouldApplyE2EMocksWithEmail } from '../utils/e2e-tests';

// Hooks
import { useBirthday } from './query/useBirthday';
import { useAppDispatch } from './redux';

// Actions
import { setHasRenderedScreen } from '../actions/events';
import { setIsFromOnboarding } from '../actions/app-setting';

// Services
import { newRelicLog } from '../services/new-relic';
import { getRewardsSdkData, handleSdkLink } from '../utils/rewards-sdk';

export const useOnboarding = () => {
  const dispatch = useAppDispatch();
  const [trackingOnboarding, setTrackingOnboarding] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState<null | boolean>(null);
  const fullUserName = useSelector(selectUserFullname);
  const accountCreated = useSelector(selectAccountCreatedAt);
  const userEmail = useSelector(selectUserEmail);
  const cutOff = shouldApplyE2EMocksWithEmail({ email: userEmail }) ? '2019-04-02' : '2024-04-02';
  const actAftercutOff = dayjs(accountCreated).isAfter(cutOff);
  const { data: dob, refetch, isLoading: isLoadingBirthday } = useBirthday();

  const trackOnboarding = () => {
    setTrackingOnboarding(true);
    newRelicLog({
      message: 'Onboarding started',
      eventName: 'app_onboarding_start',
    });
  };

  const onOnboardingFinished = async () => {
    setShowOnboarding(false);
    dispatch(setHasRenderedScreen());
    trackingOnboarding &&
      newRelicLog({
        message: 'Onboarding finished',
        eventName: 'app_onboarding_end',
      });

    removeE2EBdayEnabled();
    handleSdkLink((await getRewardsSdkData()) || {});
  };

  const checkShowOnboarding = () => {
    const showOnboarding = Boolean(actAftercutOff) && (!userHasFullName(fullUserName) || (!dob && !isLoadingBirthday));

    dispatch(setIsFromOnboarding(showOnboarding));
    setShowOnboarding(showOnboarding);
    return showOnboarding;
  };

  useEffect(() => {
    checkShowOnboarding();
  }, [actAftercutOff, dob, fullUserName, isLoadingBirthday]);

  return { showOnboarding, onOnboardingFinished, refetch, trackOnboarding };
};
