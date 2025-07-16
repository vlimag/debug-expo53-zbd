import React, { useCallback } from 'react';

// Components
import { GenericIssue } from '../../components/generic-issue';
import { Button } from '../../components/atoms/button';

// Utils
import { toastError } from '../../utils/toast';
import { getVisitorData } from '../../utils/get-visitor-data';
import { goBack, navigate } from '../../router/navigation-service';

// Constants
import { SUPPORT_MENU } from '../../constants/routes';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { spacing } from '../../theme';
import { ICONS } from '../../constants/icons';

// Hooks
import { useAppDispatch } from '../../hooks/redux';
import { useIpAddress } from '../../hooks/useIpAddress';
import { useFingerprint } from '../../hooks/useFingerprint';
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';

// Actions
import { setMustRetryFingerprint } from '../../actions/fingerprint';

// Types
import { ButtonTypes } from '../../types/components/atoms/button';

export const BadConnectionScreen = () => {
  useAndroidBackButton();
  const dispatch = useAppDispatch();
  const { refetch: fetchIpAddress } = useIpAddress();
  const { data: fingerprintData, reloadFingerprint } = useFingerprint();

  const handleSupport = () => navigate(SUPPORT_MENU);

  const description = `To protect the ZBD platform, we monitor for fraudulent IPs and VPN usage. 

Please change your connection and try again. If the issue persists, contact support.`;

  /**
   * Handle retry button press should:
   * 1) Refetch the IP address
   * 2) If the IP address is the same, show an error message
   * 3) If the IP address is different, update the IP address and set mustRetryFingerprint to true
   * 4) Re init fingerprint
   * 5) Go back to the previous screen to attempt new sign up
   */
  const handleRetry = useCallback(async () => {
    try {
      const { ipAddress } = await getVisitorData();
      const { data: newIpAddress } = (await fetchIpAddress()) || {};
      if (newIpAddress === ipAddress) return toastError('Please update your connection and try again.');
      await dispatch(setMustRetryFingerprint(true));
      await reloadFingerprint();
      goBack();
    } catch (error) {
      toastError('There was an error. Please try again.');
      console.error('Failed to update IP / refetch fingerprint:', error);
    }
  }, [fetchIpAddress, fingerprintData]);

  return (
    <GenericIssue
      title="Invalid Connection"
      description={description}
      buttonLabel="Contact Support"
      buttonOnClick={handleSupport}
      ableToNavigateBack
      isFingerprintIssue
      buttonProps={{
        wrapperStyles: { marginTop: spacing.base * 2 },
        type: ButtonTypes.SECONDARY_TRANSPARENT_BUTTON,
        icon: ICONS.ARROW_RIGHT,
        iconRight: true,
        labelStyles: {
          fontWeight: 100,
        },
      }}
    >
      <Button
        type={PRIMARY_BUTTON}
        label="Try again"
        onPress={handleRetry}
        wrapperStyles={{ marginTop: spacing.base * 3 }}
      />
    </GenericIssue>
  );
};
