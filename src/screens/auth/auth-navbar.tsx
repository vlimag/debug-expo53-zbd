/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import { Platform } from 'react-native';
import { ICONS } from '../../constants/icons';
import { NavBarContainer } from '../../containers/nav-bar';
import { PLATFORM_IOS } from '../../constants/platform';
import { colors } from '../../theme';
import { AUTH_NAVBAR_BTN } from '../../constants/tests';

type AuthNavbarProps = {
  onBack?: (...args: Array<any>) => any;
};

export const AuthNavbar = ({ onBack }: AuthNavbarProps) => {
  return (
    <NavBarContainer
      title={Platform.OS === PLATFORM_IOS ? 'Back' : ''}
      leftIconName={ICONS.ARROW_LEFT}
      iosLeftBtnID={AUTH_NAVBAR_BTN}
      customIOSBackAction={onBack}
      isTransparentBackground
      leftIconOnPress={onBack}
      leftIconTestID={AUTH_NAVBAR_BTN}
      iosBackButtonColor={colors.offBlack2}
      titleColor={colors.offBlack2}
      leftIconColor={colors.offBlack2}
    />
  );
};
