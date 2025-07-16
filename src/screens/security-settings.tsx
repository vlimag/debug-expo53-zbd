/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { ScrollView, StyleSheet, Alert, Linking } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTheme } from 'styled-components/native';

// Constants
import { spacing } from '../theme';
import { SECURITY_SETTINGS_SCREEN_WRAPPER_ID } from '../constants/tests';
import { TOUCHID } from '../constants/biometric';
import { ICONS } from '../constants/icons';
import { TWO_FACTOR_AUTH_ROUTE, TWO_FACTOR_DISABLE_ROUTE } from '../constants/routes';

// Components
import { NavBarContainer } from '../containers/nav-bar';
import { SwitchListItem } from '../components/switch-list-item';
import { ActionListItem } from '../components/action-list-item';
import { SectionTitle } from '../components/section-title';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';

// Actions
import { fetchUser } from '../actions/user';

// Selectors
import { selectAccount } from '../selectors/account';

// Utils
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import {
  getBioMetricType,
  getHasHardware,
  getIsEnrolled,
  localGetBioIdEnabled,
  localSetBioIdEnabled,
} from '../utils/biometric';
import { goBack, navigate } from '../router/navigation-service';

// Hooks
import { useAppDispatch } from '../hooks/redux';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  content: {
    paddingBottom: 5 * spacing.base,
  },
});

export const SecuritySettingsScreen = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const account = useSelector(selectAccount);
  const [hasHardware, setHasHardware] = useState<boolean>(false);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState<boolean>(false);
  const [isBiometricEnrolled, setIsBiometricEnrolled] = useState<boolean>(false);
  const [biometricType, setBiometricType] = useState<string>(TOUCHID);
  useAndroidBackButton();

  useEffect(() => {
    dispatch(fetchUser());
    configureBioIdState();
  }, []);

  const handle2FAChange = useCallback(() => {
    if (account.data.is2faEnabled) {
      Alert.alert(
        'Disable 2FA',
        'Are you sure you want to disable two factor authentication? You must enter your 2FA token again to successfully disable it.',
        [
          {
            text: 'Yes',
            onPress: () => navigate(TWO_FACTOR_DISABLE_ROUTE),
          },
          {
            text: 'Cancel',
            onPress: () => {},
            style: 'cancel',
          },
        ]
      );
    } else {
      navigate(TWO_FACTOR_AUTH_ROUTE);
    }
  }, [account.data.is2faEnabled]);

  const configureBioIdState = useCallback(async () => {
    const bioType = await getBioMetricType();
    const hardwareDevice = await getHasHardware();
    const enrolled = await getIsEnrolled();
    const enabled = await localGetBioIdEnabled(account.data.id);
    setBiometricType(bioType);
    setHasHardware(hardwareDevice);
    setIsBiometricEnrolled(enrolled);
    setIsBiometricEnabled(enabled);
  }, [account.data.id]);

  const handleBioIdChange = useCallback(
    async (value: boolean) => {
      await localSetBioIdEnabled(account.data.id, value);
      setIsBiometricEnabled(value);
    },
    [account.data.id]
  );

  const renderBioIdItem = useCallback(() => {
    let actionListDesc = `Use ${biometricType} to perform spending actions securely.`;

    if (hasHardware && isBiometricEnrolled) {
      return (
        <SwitchListItem
          title={biometricType}
          description={actionListDesc}
          isChecked={isBiometricEnabled}
          onChange={handleBioIdChange}
        />
      );
    }

    if (!hasHardware) {
      actionListDesc = `Go to ZBD in App Settings to enable ${biometricType}. (recommended).`;
    } else if (!isBiometricEnrolled) {
      actionListDesc = `Set up ${biometricType} on your device perform spending actions securely.`;
    }

    return (
      <ActionListItem
        title={biometricType}
        description={actionListDesc}
        buttonText="Open Settings"
        onPress={() => Linking.openSettings()}
        isButtonVisible
      />
    );
  }, [hasHardware, isBiometricEnrolled, biometricType, isBiometricEnabled, handleBioIdChange]);

  return (
    <ScreenWrapperContainer
      testID={SECURITY_SETTINGS_SCREEN_WRAPPER_ID}
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.colors.securitySettingsBackground,
        },
      ]}
    >
      <NavBarContainer
        title="Security"
        leftIconName={ICONS.ARROW_LEFT}
        leftIconColor={theme.colors.textPrimary}
        leftIconOnPress={goBack}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            backgroundColor: theme.colors.securitySettingsBackground,
          },
        ]}
      >
        <TopPadding />
        <SectionTitle label="Account" />
        <SwitchListItem
          title="Enable Two-Factor Authentication"
          description="Enhance your account security with Two-Factor Authentication."
          isChecked={account.data.is2faEnabled}
          onChange={handle2FAChange}
        />
        <SectionTitle label="Device" />
        {renderBioIdItem()}
      </ScrollView>
    </ScreenWrapperContainer>
  );
};
