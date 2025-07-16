import React from 'react';
import { Platform } from 'react-native';
import styled from 'styled-components/native';

// Constants
import { spacing } from '../../theme';
import { PLATFORM_ANDROID } from '../../constants/platform';
import { maintenanceMode } from '../../constants/messages';

// Hooks
import { useLaunchDataNoAuth } from '../../hooks/query/useLaunchDataNoAuth';

// Utils
import { NotifierComponent, NotifierType } from '../../utils/toast';

const MaintenanceWrapper = styled.View`
  margin: -${Platform.OS === PLATFORM_ANDROID ? 0 : spacing.base * 5}px ${spacing.base * 3}px 0;
`;

export const MaintenanceBanner = () => {
  const { maintenanceBanner: maintenanceBannerMagneto, maintenanceBannerUnleash } = useLaunchDataNoAuth();

  if (!maintenanceBannerMagneto && !maintenanceBannerUnleash) return null;
  return (
    <MaintenanceWrapper>
      <NotifierComponent text1={maintenanceMode} type={NotifierType.Error} isStatic />
    </MaintenanceWrapper>
  );
};
