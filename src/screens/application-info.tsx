/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import Constants from 'expo-constants';
import { Platform, ScrollView } from 'react-native';
import * as Device from 'expo-device';
import { useSelector } from 'react-redux';

// Components
import { NavBarContainer } from '../containers/nav-bar';
import { SectionTitle } from '../components/section-title';
import { TopPadding } from '../components/atoms/top-padding';
import { DetailListItem } from '../components/detail-list-item';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Utils
import { goBack } from '../router/navigation-service';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Constants
import { spacing } from '../theme';
import { ICONS } from '../constants/icons';
import { version } from '../../package.json';
import { PLATFORM_IOS } from '../constants/platform';
import { APPLICATION_INFO_SCREEN_WRAPPER_ID } from '../constants/tests';

// Selectors
import { selectTheme } from '../selectors/theme';

export const ApplicationInfoScreen = () => {
  const theme = useSelector(selectTheme);
  useAndroidBackButton();

  const close = () => goBack();

  const platform = Platform.OS === PLATFORM_IOS ? 'iOS' : 'Android';
  return (
    <ScreenWrapperContainer
      testID={APPLICATION_INFO_SCREEN_WRAPPER_ID}
      style={{
        flex: 1,
        backgroundColor: theme.colors.applicationInfoBackground,
      }}
    >
      <NavBarContainer
        title="App Information"
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={close}
        leftIconColor={theme.colors.textPrimary}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <ScrollView
        contentContainerStyle={{
          backgroundColor: theme.colors.applicationInfoBackground,
          paddingBottom: 5 * spacing.base,
        }}
      >
        <TopPadding />
        <SectionTitle label="Application" />
        <DetailListItem label="Name" value={'ZBD App'} />
        <DetailListItem label="App Version" value={`v${version}`} />
        <SectionTitle label="Device" />
        <DetailListItem label="Platform" value={platform} />
        <DetailListItem label="Name" value={Constants.deviceName} />
        {Platform.OS !== PLATFORM_IOS && <DetailListItem label="Model" value={Device.deviceYearClass} />}
        {Platform.OS === PLATFORM_IOS && (
          <>
            <DetailListItem label="Year" value={Device.deviceYearClass} />
            <DetailListItem label="Model" value={Constants.platform.ios.model} />
          </>
        )}
      </ScrollView>
    </ScreenWrapperContainer>
  );
};
