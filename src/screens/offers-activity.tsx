/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import React, { memo, useCallback, useMemo, useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import { useSelector } from 'react-redux';

// Components
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { ActivityEarningsBanner } from '../components/earn/activity/earnings-banner';
import { ActivityTransactionsList } from '../components/earn/activity/transactions-list';
import { EarnActivityModal } from '../components/earn/activity/modals';

// Utils
import { navigate } from '../router/navigation-service';
import { queryClient } from '../utils/react-query';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { usePromptIdVerification } from '../hooks/use-prompt-id-verification';

// Constants
import { OFFERS_ACTIVITY_SCREEN_WRAPPER_ID } from '../constants/tests';
import { ICONS } from '../constants/icons';
import { spacing } from '../theme';
import { HOME_ROUTE, PASS_KYC_ROUTE } from '../constants/routes';
import { OffersActivityModalEnum, OffersActivityTabNames } from '../constants/offers-activity';
import { IdVerificationNavigationOriginEnum, VerificationState } from '../constants/id-verification';
import { EARN_PENDING_EARNINGS } from '../constants/queries';

// Selectors
import { selectIdVerified } from '../selectors/account';
import { selectIdVerification } from '../selectors/id-verification';

const Tab = createMaterialTopTabNavigator();

const TopWrapper = styled.View`
  gap: ${spacing.base * 1.5}px;
  margin-bottom: ${spacing.base}px;
`;

const ScreenWrapper = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
`;

export const OffersActivityScreen = memo(() => {
  const [modalData, setModalData] = useState<{
    type: OffersActivityModalEnum | null;
    payableFrom?: string;
    reason?: string;
  } | null>(null);

  const theme = useTheme();
  const { promptIdVerification } = usePromptIdVerification();

  const isIdVerified = useSelector(selectIdVerified);
  const { status: verificationStatus } = useSelector(selectIdVerification);

  const canSeeKycBanner = promptIdVerification && !isIdVerified && verificationStatus !== VerificationState.Approved;

  const onIdVerificationClicked = useMemo(
    () =>
      canSeeKycBanner
        ? () => navigate(PASS_KYC_ROUTE, { navigationOrigin: IdVerificationNavigationOriginEnum.OffersActivityScreen })
        : undefined,
    [canSeeKycBanner]
  );

  const goHome = useCallback(() => navigate(HOME_ROUTE), []);

  useAndroidBackButton(goHome);

  const onModalClose = useCallback(() => setModalData(null), []);

  const onItemClicked = useCallback(
    ({ reason, payableFrom, type }: { reason?: string; payableFrom?: string; type: OffersActivityModalEnum }) => {
      setModalData({ type, payableFrom, reason });
    },
    []
  );

  const onRefreshGamesAndOffers = useCallback(() => {
    queryClient.invalidateQueries([EARN_PENDING_EARNINGS]);
  }, []);

  return (
    <ScreenWrapperContainer
      backgroundColor={theme.colors.background}
      noBottom
      testID={OFFERS_ACTIVITY_SCREEN_WRAPPER_ID}
    >
      <EarnActivityModal
        type={modalData?.type}
        payableFrom={modalData?.payableFrom}
        reason={modalData?.reason}
        onClose={onModalClose}
        onIdVerificationClicked={onIdVerificationClicked}
      />
      <NavBarContainer
        leftIconColor={theme.colors.navbarIcon}
        title={'Your Rewards'}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goHome}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <TopPadding />
      <Tab.Navigator
        initialRouteName={OffersActivityTabNames.EARN_GAMES}
        tabBar={() => (
          <TopWrapper>
            <ActivityEarningsBanner onIdVerificationClicked={onIdVerificationClicked} />
          </TopWrapper>
        )}
      >
        <Tab.Screen name={OffersActivityTabNames.EARN_GAMES}>
          {() => (
            <ScreenWrapper>
              <ActivityTransactionsList onItemClicked={onItemClicked} onRefresh={onRefreshGamesAndOffers} />
            </ScreenWrapper>
          )}
        </Tab.Screen>
      </Tab.Navigator>
    </ScreenWrapperContainer>
  );
});
