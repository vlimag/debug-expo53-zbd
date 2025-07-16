import { StatusBar, Platform } from 'react-native';
import { DARK_THEME, LIGHT_THEME } from '../constants/themes';
import { PLATFORM_IOS, PLATFORM_ANDROID } from '../constants/platform';
import { STATUS_BAR_DARK_CONTENT, STATUS_BAR_LIGHT_CONTENT } from '../constants/status-bar';
import { colors } from '../theme';
import { ThemePropType } from '../types/theme/theme';

export const setStatusBarPrimary = (theme: ThemePropType) => {
  if (theme.type === LIGHT_THEME) {
    if (Platform.OS === PLATFORM_IOS) {
      StatusBar.setBarStyle(STATUS_BAR_DARK_CONTENT, true);
    }

    if (Platform.OS === PLATFORM_ANDROID) {
      StatusBar.setBarStyle(STATUS_BAR_DARK_CONTENT);
      StatusBar.setBackgroundColor(colors.offWhite, true);
    }
  }

  if (theme.type === DARK_THEME) {
    if (Platform.OS === PLATFORM_IOS) {
      StatusBar.setBarStyle(STATUS_BAR_LIGHT_CONTENT, true);
    }

    if (Platform.OS === PLATFORM_ANDROID) {
      StatusBar.setBarStyle(STATUS_BAR_LIGHT_CONTENT);
      StatusBar.setBackgroundColor(colors.offDark2, true);
    }
  }
};

export const setStatusBarSecondary = (theme: Record<string, any>) => {
  if (theme.type === LIGHT_THEME) {
    if (Platform.OS === PLATFORM_IOS) {
      StatusBar.setBarStyle(STATUS_BAR_LIGHT_CONTENT, true);
    }

    if (Platform.OS === PLATFORM_ANDROID) {
      StatusBar.setBarStyle(STATUS_BAR_DARK_CONTENT, true);
    }
  }

  if (theme.type === DARK_THEME) {
    if (Platform.OS === PLATFORM_IOS) {
      StatusBar.setBarStyle(STATUS_BAR_LIGHT_CONTENT, true);
    }

    if (Platform.OS === PLATFORM_ANDROID) {
      StatusBar.setBarStyle(STATUS_BAR_LIGHT_CONTENT);
      StatusBar.setBackgroundColor(theme.colors.tabBackground, true);
    }
  }
};
