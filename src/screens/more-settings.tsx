/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { useTheme } from 'styled-components/native';
import { ActionSheetOptions, useActionSheet } from '@expo/react-native-action-sheet';

// Components
import { DetailListItem } from '../components/detail-list-item';
import { SectionTitle } from '../components/section-title';
import { NavBarContainer } from '../containers/nav-bar';
import { Icon } from '../components/icon';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';

// Constants
import { DARK_THEME, LIGHT_THEME } from '../constants/themes';
import { ICONS } from '../constants/icons';
import { spacing } from '../theme';
import { MORE_SETTINGS_SCREEN_WRAPPER_ID } from '../constants/tests';

// Utils
import { goBack } from '../router/navigation-service';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Actions
import { setDarkTheme, setLightTheme } from '../actions/theme';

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

export const MoreSettingsScreen = () => {
  const { showActionSheetWithOptions } = useActionSheet();
  useAndroidBackButton();
  const dispatch = useAppDispatch();
  const theme = useTheme();

  const capitalize = (str: string) => (str ? str.charAt(0).toUpperCase() + str.slice(1) : '');

  const openThemeOptions: () => any = () => {
    const onPress = (index: number) => {
      switch (index) {
        case 0:
          dispatch(setLightTheme());
          break;

        case 1:
          dispatch(setDarkTheme());
          break;

        default:
          break;
      }
    };

    const config: ActionSheetOptions = {
      cancelButtonIndex: 3,
      destructiveButtonIndex: 3,
      title: 'Pick a theme style',
      textStyle: {
        textTransform: 'capitalize',
      },
      destructiveColor: theme.colors.appearanceSettingsCancelIcon,
      options: [`${capitalize(LIGHT_THEME)}`, `${capitalize(DARK_THEME)}`, 'Cancel'],
      icons: [
        <Icon key={ICONS.SUN} size={22} name={ICONS.SUN} color={theme.colors.appearanceSettingsIcon} />,
        <Icon key={ICONS.MOON} size={22} name={ICONS.MOON} color={theme.colors.appearanceSettingsIcon} />,
        <Icon
          key={ICONS.X_OCTAGON}
          size={22}
          name={ICONS.X_OCTAGON}
          color={theme.colors.appearanceSettingsCancelIcon}
        />,
      ],
    };
    showActionSheetWithOptions(config, onPress);
  };

  return (
    <ScreenWrapperContainer
      testID={MORE_SETTINGS_SCREEN_WRAPPER_ID}
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.colors.appearanceSettingsBackground,
        },
      ]}
    >
      <NavBarContainer
        title="Personalization"
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        leftIconColor={theme.colors.textPrimary}
        isTransparentBackground
      />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            backgroundColor: theme.colors.appearanceSettingsBackground,
          },
        ]}
      >
        <TopPadding />
        <SectionTitle label="Visual" />
        <DetailListItem label="Theme" onPress={openThemeOptions} value={capitalize(theme.type)} />
      </ScrollView>
    </ScreenWrapperContainer>
  );
};
