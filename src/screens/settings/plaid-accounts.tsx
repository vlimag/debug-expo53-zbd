/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useCallback, useEffect, ReactNode } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import { View, ScrollView, Platform } from 'react-native';
import Constants from 'expo-constants';

// Actions
import { fetchPlaidLinkedAccounts } from '../../actions/plaid';

// Components
import { NavBarContainer } from '../../containers/nav-bar';
import { TopPadding } from '../../components/atoms/top-padding';
import { PrimaryLabel } from '../../components/atoms/styled-atoms/styled';
import { Icon } from '../../components/icon';
import { PlaidButton } from '../../components/atoms/buttons/plaid-button';
import { LinkedBank } from '../../components/plaid/linked-bank';
import { RefreshControlWrapper } from '../../components/refresh-control';
import { ScreenWrapperContainer } from '../../containers/screenWrapper';

// Router
import { goBack } from '../../router/navigation-service';

// Selectors
import { selectTheme } from '../../selectors/theme';
import { selectPlaidLinkedAccounts } from '../../selectors/plaid';

// Constants
import { ICONS } from '../../constants/icons';
import { typo, spacing, colors, vars } from '../../theme';

// Hooks
import { useScreen } from '../../hooks/useScreen';
import { PLAID_LINKED_ACCOUNTS_SCREEN_WRAPPER_ID } from '../../constants/tests';
import { PLATFORM_ANDROID } from '../../constants/platform';

// Hooks
import { useAppDispatch } from '../../hooks/redux';
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';

// Types
import { LinkedBankType } from '../../types/plaid/account';

const LinkedAccountsTitle = styled(PrimaryLabel)<{ $screenWidth: number }>`
  font-family: ${typo.main.whyteBold};
  width: ${({ $screenWidth }) => $screenWidth - spacing.base * 6}px;
  margin: 0 auto;
`;

const NoLinkedAccounts = styled(PrimaryLabel)<{ $screenWidth: number }>`
  text-align: center;
  width: ${({ $screenWidth }) => $screenWidth - spacing.base * 6}px;
  margin: 0 auto;
  padding: ${spacing.base * 3}px 0;
`;

const LinkAccountWrapper = styled.View<{ $screenWidth: number }>`
  background-color: ${({ theme }) => theme.colors.listItemBackground};
  justify-content: space-between;
  align-items: center;
  padding: ${spacing.base * 2}px ${spacing.base * 3}px;
  width: ${({ $screenWidth }) => $screenWidth - spacing.base * 6}px;
  flex-flow: row;
  margin: 0 auto;
  border-radius: ${vars.borderRadius}px;
`;

const BanksContainer = styled.View`
  margin-top: 10px;
  gap: ${spacing.base * 2}px;
`;

const Label = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
`;

const IconWrapper = styled.View`
  border-radius: 50px;
  background-color: ${colors.lime};
  width: 30px;
  height: 30px;
  justify-content: center;
  align-items: center;
`;

const LinkBankAccount = ({ screenWidth }: { screenWidth: number }) => (
  <PlaidButton>
    <LinkAccountWrapper $screenWidth={screenWidth}>
      <Label>Link a bank account or card</Label>
      <IconWrapper>
        <Icon name={ICONS.Z_CROSS_ICON} color={colors.black} size={18} />
      </IconWrapper>
    </LinkAccountWrapper>
  </PlaidButton>
);

export const PlaidAccountsScreen = () => {
  const { screenWidth } = useScreen();
  const dispatch = useAppDispatch();
  const linkedAccounts = useSelector(selectPlaidLinkedAccounts);
  const theme = useSelector(selectTheme);
  useAndroidBackButton();

  useEffect(() => {
    dispatch(fetchPlaidLinkedAccounts());
  }, []);

  const LinkedBankAccounts = useCallback(() => {
    if (!linkedAccounts?.length)
      return (
        <View>
          <NoLinkedAccounts
            $screenWidth={screenWidth}
          >{`Nothing here yet. \n Link a bank account or card to get started.`}</NoLinkedAccounts>
        </View>
      );

    return (
      <View>
        <LinkedAccountsTitle $screenWidth={screenWidth}>Manage your external accounts</LinkedAccountsTitle>
        <BanksContainer>
          {linkedAccounts.map((account: LinkedBankType) => (
            <LinkedBank key={account.accessTokenId} bank={account} />
          ))}
        </BanksContainer>
      </View>
    );
  }, [linkedAccounts]);

  const renderNavBar: (...args: Array<any>) => ReactNode = () => (
    <NavBarContainer
      leftIconOnPress={goBack}
      title="Linked Cards"
      leftIconName={ICONS.ARROW_LEFT}
      leftIconColor={theme.colors.textPrimary}
      navbarWrapperStyles={{
        borderBottomWidth: 0,
      }}
    />
  );

  return (
    <ScreenWrapperContainer
      testID={PLAID_LINKED_ACCOUNTS_SCREEN_WRAPPER_ID}
      style={{ backgroundColor: theme.colors.background }}
    >
      <View>
        {renderNavBar()}
        <TopPadding />
        <ScrollView
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={80}
          contentContainerStyle={{
            gap: spacing.base * 3,
            paddingBottom: 50 + (Platform.OS === PLATFORM_ANDROID ? 0 : Constants.statusBarHeight),
          }}
          refreshControl={<RefreshControlWrapper onRefresh={() => dispatch(fetchPlaidLinkedAccounts())} />}
        >
          <LinkBankAccount screenWidth={screenWidth} />
          <LinkedBankAccounts />
        </ScrollView>
      </View>
    </ScreenWrapperContainer>
  );
};
