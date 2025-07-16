/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import styled, { useTheme } from 'styled-components/native';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Components
import { NavBarContainer } from '../containers/nav-bar';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';

// Constants
import { ICONS } from '../constants/icons';
import { typo } from '../theme';
import { LocationBox } from '../components/location-box';

const PAGE_TITLE = 'Location';
const Wrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.background};
  flex: 1;
  padding: 20px;
`;

const HeaderText = styled.Text`
  color: ${({ theme }) => theme.colors.walletHeaderText};
  font-size: 14px;
  font-family: ${typo.main.whyteBold};
  margin-bottom: 20px;
`;

type Props = {
  theme: any;
  navigation: Record<string, any>;
  fetchSettings: (...args: Array<any>) => any;
  updateCurrency: (...args: Array<any>) => any;
  settings: Record<string, any>;
};

export const LocationSettings = ({ navigation }: Props) => {
  const theme = useTheme();
  useAndroidBackButton();

  const handleGoBack = () => navigation.goBack();

  return (
    <ScreenWrapperContainer bgColor={theme.colors.background}>
      <NavBarContainer
        leftIconOnPress={handleGoBack}
        title={PAGE_TITLE}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconColor={theme.colors.textPrimary}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <TopPadding />
      <Wrapper theme={theme}>
        <HeaderText>Your location</HeaderText>
        <LocationBox />
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
