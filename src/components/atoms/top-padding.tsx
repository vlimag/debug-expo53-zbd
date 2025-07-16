// Setting up this component, so that in the future,
// if navbar height / behavior changes, we would have
// a quick way to handle it.
import React from 'react';
import styled from 'styled-components/native';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Components
import { MaintenanceBanner } from '../notification-banners/maintenance';

// Constants
import { PLATFORM_IOS } from '../../constants/platform';

export const topPaddingSize = 70 + (Platform.OS === PLATFORM_IOS ? Constants.statusBarHeight - 20 : 0);

const TopPaddingWrapper = styled.View`
  height: ${topPaddingSize}px;
`;

export const TopPadding = ({ testID }: { testID?: string }) => (
  <>
    <TopPaddingWrapper testID={testID} />
    <MaintenanceBanner />
  </>
);
