/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import { View, StyleSheet, Text, Linking, Platform } from 'react-native';
import { useSelector } from 'react-redux';

// Components
import { NavBarContainer } from '../containers/nav-bar';
import { Button } from '../components/atoms/button';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Utils
import { goBack } from '../router/navigation-service';
import { selectTheme } from '../selectors/theme';

// Constants
import { ICONS } from '../constants/icons';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { colors, typo } from '../theme';
import { PLATFORM_ANDROID } from '../constants/platform';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  text: {
    color: colors.white,
    maxWidth: 250,
    fontSize: 17,
    fontFamily: typo.main.semiBold,
    textAlign: 'center',
    lineHeight: 26,
    paddingBottom: 40,
  },
});

export const CameraNoPermissionScreen = () => {
  console.log('inside CameraNoPermissionScreen');
  const theme = useSelector(selectTheme);
  useAndroidBackButton();
  const goToAppSettings: (...args: Array<any>) => any = () => Linking.openSettings();

  return (
    <ScreenWrapperContainer style={styles.wrapper}>
      <NavBarContainer
        rightIconName={Platform.OS === PLATFORM_ANDROID && ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        title="No Camera"
      />
      <View style={styles.cameraWrapper}>
        <Text style={{ ...styles.text, color: theme.colors.textPrimary }}>
          ZBD needs Camera permissions in order to scan QR codes.
        </Text>
        <Button icon={ICONS.SETTINGS} type={PRIMARY_BUTTON} label="Open App Settings" onPress={goToAppSettings} />
      </View>
    </ScreenWrapperContainer>
  );
};
