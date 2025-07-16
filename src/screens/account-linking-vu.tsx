/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useCallback } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import { View, ScrollView, StyleSheet } from 'react-native';
// Component
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { CashoutCard } from '../components/cash-out/card';
// Router
import { goBack, navigate } from '../router/navigation-service';

// Utils
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { getEmailDomain, getEmailUsername } from '../utils/user';

// Redux
import { selectTheme } from '../selectors/theme';
import { selectLinkedAccounts } from '../selectors/linked-accounts';

// Constants
import { ICONS } from '../constants/icons';
import { typo, spacing } from '../theme';
import { LINKING_PARTNER_ROUTE, LINK_LIGHTNING_ADDR_ROUTE } from '../constants/routes';
import { HUBDB_PROVIDER_LOGO } from '../constants/cash-out';
import images from '../theme/images';
import { LIGHTNING_LINKING_SCREEN_WRAPPER_ID } from '../constants/tests';

// Hooks
import { useGeneralLightningProviders } from '../hooks/useGeneralLightningProviders';
import { useScreen } from '../hooks/useScreen';

const PAGE_TITLE = 'Linked Accounts';

const createStyles = (screenWidth: number) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    content: {
      justifyContent: 'space-between',
      width: screenWidth,
    },
  });
const ItemsContainer = styled.View`
  background-color: ${({ theme }) => theme.colors.listItemBackground};
  padding: 0 ${spacing.base * 3}px ${spacing.base * 3}px;
`;

const LinkLightningLabel = styled.Text`
  text-align: center;
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const LinkLightningContainer = styled.TouchableOpacity`
  width: 100%;
`;

const TopView = styled.View`
  background-color: ${({ theme }) => theme.colors.listItemBackground};
  width: 100%;
  height: ${spacing.base * 3}px;
  margin-bottom: -1px;
`;

const EmptyWrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.listItemBackground};
  justify-content: center;
  align-items: center;
  padding: 0 ${spacing.base * 3}px ${spacing.base * 3}px;
`;

const EmptyTitleWrapper = styled.View`
  flex-direction: row;
  align-items: center;
`;

const EmptyTitleLabel = styled.Text`
  font-size: ${typo.size.medium}px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const EmptyDesc = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-top: 6px;
`;

const EmptyAt = styled.Image`
  height: 16px;
  width: 16px;
  margin: 0 6px;
`;

export const AccountLinkingVUScreen = () => {
  const { screenWidth } = useScreen();
  const styles = createStyles(screenWidth);
  const linkedAccounts = useSelector(selectLinkedAccounts);
  const theme = useSelector(selectTheme);
  useAndroidBackButton();
  const generalLightningProviders = useGeneralLightningProviders();
  const renderEmptyView = useCallback(
    () => (
      <EmptyWrapper>
        <EmptyTitleWrapper>
          <EmptyTitleLabel>you</EmptyTitleLabel>
          <EmptyAt source={images.lnAddress} />
          <EmptyTitleLabel>app.com</EmptyTitleLabel>
        </EmptyTitleWrapper>
        <EmptyDesc>
          {'Easily link any Lightning Address for you to\nwithdraw your sats to. No minimum withdrawal.'}
        </EmptyDesc>
      </EmptyWrapper>
    ),
    [linkedAccounts]
  );

  const renderNavBar: (...args: Array<any>) => any = () => (
    <NavBarContainer
      leftIconOnPress={goBack}
      title={PAGE_TITLE}
      leftIconName={ICONS.ARROW_LEFT}
      leftIconColor={theme.colors.textPrimary}
      navbarWrapperStyles={{
        borderBottomWidth: 0,
      }}
    />
  );

  return (
    <ScreenWrapperContainer
      testID={LIGHTNING_LINKING_SCREEN_WRAPPER_ID}
      style={{ ...styles.container, backgroundColor: theme.colors.background }}
    >
      <View>
        {renderNavBar()}
        <TopPadding />
        <ScrollView contentContainerStyle={styles.content}>
          <TopView />
          {!generalLightningProviders.length && renderEmptyView()}
          {generalLightningProviders.map((el, index) => (
            <ItemsContainer key={index}>
              <CashoutCard
                title={getEmailUsername(el.lnAddress)}
                description={`@${getEmailDomain(el.lnAddress)} `}
                isKnownProvider={!el.isCustom}
                isLinked
                logo={
                  el?.values?.[HUBDB_PROVIDER_LOGO]
                    ? {
                        uri: el.values[HUBDB_PROVIDER_LOGO]?.url,
                      }
                    : images.generalLNAddressLogo
                }
                onPress={() =>
                  navigate(LINKING_PARTNER_ROUTE, {
                    partner: el,
                    isLinked: true,
                  })
                }
              />
            </ItemsContainer>
          ))}
          <ItemsContainer>
            <LinkLightningContainer onPress={() => navigate(LINK_LIGHTNING_ADDR_ROUTE)}>
              <LinkLightningLabel>Link Lightning Address</LinkLightningLabel>
            </LinkLightningContainer>
          </ItemsContainer>
        </ScrollView>
      </View>
    </ScreenWrapperContainer>
  );
};
