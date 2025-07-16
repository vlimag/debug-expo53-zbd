/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import { useTheme } from 'styled-components/native';

// Components
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';
import { SetGamertag } from '../components/gamertag/change-gamertag';
import { NavBarContainer } from '../containers/nav-bar';

// Utils
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { goBack } from '../router/navigation-service';

// Constants
import { ICONS } from '../constants/icons';

const navbarWrapperStyles = {
  width: '100%',
  borderBottomWidth: 0,
};

const navbarProps = {
  leftIconTestID: 'SNAP_myzbdNavbarIcon',
  title: 'Gamertag',
};

export function ChangeGamertagScreen() {
  useAndroidBackButton();
  const theme = useTheme();
  return (
    <ScreenWrapperContainer>
      <NavBarContainer
        leftIconOnPress={goBack}
        leftIconColor={theme.colors.textPrimary}
        leftIconName={ICONS.ARROW_LEFT}
        navbarWrapperStyles={navbarWrapperStyles}
        {...navbarProps}
      />
      <TopPadding />
      <SetGamertag
        warning
        showToast
        title="Change your Gamertag"
        actionLabel="Save Gamertag"
        description={'Changing your Gamertag will also\nchange your Lightning Address.'}
      />
    </ScreenWrapperContainer>
  );
}
