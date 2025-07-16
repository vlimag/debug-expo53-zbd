import React from 'react';

// Components
import { GenericIssue } from '../../components/generic-issue';

// Utils
import { navigate } from '../../router/navigation-service';

// Constants
import { SUPPORT_MENU } from '../../constants/routes';

// Hooks
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';

export const AccountSuspendedScreen = () => {
  const handleSupport = () => navigate(SUPPORT_MENU);
  useAndroidBackButton();

  return (
    <GenericIssue
      title="Account Issue Detected"
      description="We actively monitor the ZBD app and have found an issue with your account. Please reach out to customer service for more details."
      buttonLabel="Contact Support"
      buttonOnClick={handleSupport}
      ableToNavigateBack
    />
  );
};
