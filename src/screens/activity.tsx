/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import React, { memo, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import styled, { useTheme } from 'styled-components/native';

// Selectors
import { selectPeerPayment } from '../selectors/peer-payment';

// Components
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { NavBarContainer } from '../containers/nav-bar';
import { NotificationsNavBar } from '../components/tab-bar';
import { PeerPaymentListItemContainer } from '../containers/peer-payment-list-item';
import { TopPadding } from '../components/atoms/top-padding';

// Screens
import { TransactionsScreen } from './transactions';

// Utils
import { spacing, typo } from '../theme';
import { goBack, navigate } from '../router/navigation-service';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Constants
import { ACTIVITY_SCREEN_WRAPPER_ID } from '../constants/tests';
import { ACTIVITY_TABS } from '../constants/common';
import { ICONS } from '../constants/icons';

const Tab = createMaterialTopTabNavigator();
const ListWrapper = styled.ScrollView`
  background-color: ${({ theme }) => theme.colors.background};
`;

const EmptyPaymentsOutterWrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.background};
  flex: 1;
`;

const EmptyPaymentsWrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.background};
  border-bottom-color: ${({ theme }) => theme.colors.vouchersEmptyBorder};
  border-bottom-width: 1px;
  padding: ${2.5 * spacing.base}px ${3 * spacing.base}px;
  height: 70px;
  justify-content: center;
`;

const EmptyPaymentsLabel = styled.Text`
  letter-spacing: ${typo.letterSpacing.looser}px;
  color: ${({ theme }) => theme.colors.listItemText};
`;

export const ActivityScreen = memo(
  ({ navigation, route }: { route: Record<string, any>; navigation: Record<string, any> }) => {
    const peerPayment: Record<string, any> = useSelector(selectPeerPayment);

    const { params } = route;
    const { switchTo } = params || {};
    const theme = useTheme();
    useAndroidBackButton();

    useEffect(() => {
      if (switchTo) {
        navigate(switchTo);
        navigation?.setParams({
          switchTo: null,
        });
      }
    }, [switchTo]);

    const renderTabBar = useCallback((props) => <NotificationsNavBar {...props} />, []);
    const renderPeerPayments: (...args: Array<any>) => any = useCallback(() => {
      const { isFetching, pendingPayments } = peerPayment;

      if (pendingPayments.length === 0) {
        if (isFetching) return null;

        return (
          <EmptyPaymentsOutterWrapper>
            <EmptyPaymentsWrapper>
              <EmptyPaymentsLabel>You're all set!</EmptyPaymentsLabel>
            </EmptyPaymentsWrapper>
          </EmptyPaymentsOutterWrapper>
        );
      }

      return (
        <ListWrapper showsVerticalScrollIndicator={false}>
          {pendingPayments.map((p) => (
            <PeerPaymentListItemContainer secondary key={p.id} {...p} />
          ))}
        </ListWrapper>
      );
    }, [peerPayment]);

    return (
      <ScreenWrapperContainer noBottom testID={ACTIVITY_SCREEN_WRAPPER_ID}>
        <NavBarContainer
          leftIconColor={theme.colors.navbarIcon}
          title="Activities"
          leftIconOnPress={goBack}
          leftIconName={ICONS.ARROW_LEFT}
          navbarWrapperStyles={{
            borderBottomWidth: 0,
          }}
        />
        <TopPadding />
        <Tab.Navigator id={undefined} tabBar={renderTabBar}>
          <Tab.Screen name={ACTIVITY_TABS.TRANSACTIONS} component={TransactionsScreen} />
          <Tab.Screen name={ACTIVITY_TABS.REQUESTS}>{renderPeerPayments}</Tab.Screen>
        </Tab.Navigator>
      </ScreenWrapperContainer>
    );
  }
);
