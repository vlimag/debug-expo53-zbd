/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useSelector } from 'react-redux';
import { useTheme } from 'styled-components/native';

// Components
import { LimitBarListItem } from '../components/limit-bar-list-item';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { DetailListItem } from '../components/detail-list-item';
import { SectionTitle } from '../components/section-title';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';

// Utils
import { formatMsatToSat } from '../utils/amounts';
import { goBack } from '../router/navigation-service';

// Constants / Theme
import { colors, spacing, typo } from '../theme';
import { ICONS } from '../constants/icons';
import { CURRENT_LIMITS_SCREEN_WRAPPER_ID } from '../constants/tests';

// Actions
import { fetchCurrentLimits } from '../actions/fetch-current-limits';

// Selectors
import { selectAccountWalletId } from '../selectors/account';
import { selectWallet } from '../selectors/wallet';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { useAppDispatch } from '../hooks/redux';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  contentContainerStyle: {
    paddingBottom: 40,
  },
  moreInfoWrapper: {
    paddingVertical: 2 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
  },
  moreInfoText: {
    lineHeight: typo.size.large,
    fontFamily: typo.main.regular,
    fontSize: typo.size.regular,
  },
});

export const CurrentLimitsScreen = () => {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const wallet = useSelector(selectWallet);
  const walletId = useSelector(selectAccountWalletId);
  useAndroidBackButton();

  useEffect(() => {
    const fetchLimits = async () => await dispatch(fetchCurrentLimits());
    fetchLimits();
  }, [walletId, fetchCurrentLimits]);

  const renderLimits = () => {
    const { limits } = wallet;

    // Daily Limits
    const currentDailyTxCountLimit = limits && limits.dailyTxCountLimit && limits.dailyTxCountLimit.current;
    const allowedDailyTxCountLimit = limits && limits.dailyTxCountLimit && limits.dailyTxCountLimit.allowed;
    const currentDailyAmountLimit = limits && limits.dailyAmountLimit && limits.dailyAmountLimit.current;
    const allowedDailyAmountLimit = limits && limits.dailyAmountLimit && limits.dailyAmountLimit.allowed;

    // Max Transaction Size
    const maxPaymentSize = limits && limits.paymentLimits && limits.paymentLimits.maxTxAmount;
    const maxChargeSize = limits && limits.chargeLimits && limits.chargeLimits.maxTxAmount;

    // Max Balance
    const maxBalance = limits && limits.balanceLimits && limits.balanceLimits.maxBalance;

    if (!currentDailyTxCountLimit) {
      return (
        <View>
          <SectionTitle label="Loading" />
        </View>
      );
    }

    return (
      <View>
        <SectionTitle label="Daily Usage" />
        <LimitBarListItem
          suffix={'transactions'}
          title={'Transaction Count'}
          maximum={allowedDailyTxCountLimit}
          current={currentDailyTxCountLimit}
          subtitle={'Number of transactions you can perform'}
        />
        <LimitBarListItem
          isSats
          suffix={'sats'}
          title={'Transacted Amount'}
          maximum={allowedDailyAmountLimit}
          current={currentDailyAmountLimit}
          subtitle={'Sum of total amount transacted'}
        />
        <SectionTitle label="Transaction Size" />
        <DetailListItem label="Max Payment" value={`${formatMsatToSat(maxPaymentSize)} sats`} />
        <DetailListItem label="Max Charge" value={`${formatMsatToSat(maxChargeSize)} sats`} />
        <SectionTitle label="Total Balance" />
        <DetailListItem label="Max Balance" value={`${formatMsatToSat(maxBalance)} sats`} />
        <SectionTitle label="More Information" />
        <View
          style={[
            styles.moreInfoWrapper,
            {
              backgroundColor: theme.colors.listItemBackground,
            },
          ]}
        >
          <Text
            style={[
              styles.moreInfoText,
              {
                color: theme.colors.listItemDescription,
              },
            ]}
          >
            {
              'Wallet limits get reset at the end of every day (or 24-hour period).\n\nIf you reach a limit you may wait until the next day to perform the desired transaction, or you can increase limits by following our Verification Process.\n\nHead over to your Personal Settings to get started with the Verification Process and increase your wallet limits.'
            }
          </Text>
        </View>
      </View>
    );
  };

  return (
    <ScreenWrapperContainer
      testID={CURRENT_LIMITS_SCREEN_WRAPPER_ID}
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.colors.settingsBackground,
        },
      ]}
    >
      <NavBarContainer
        title="Wallet Limits"
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        leftIconColor={theme.colors.textPrimary}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <ScrollView
        contentContainerStyle={[
          styles.contentContainerStyle,
          {
            backgroundColor: theme.colors.settingsBackground,
          },
        ]}
        refreshControl={
          <RefreshControl
            colors={[colors.white]}
            refreshing={wallet.isFetchingLimits}
            onRefresh={fetchCurrentLimits}
            tintColor={theme.colors.loaderBrand}
            progressBackgroundColor={theme.colors.loaderBrand}
          />
        }
      >
        <TopPadding />
        {renderLimits()}
      </ScrollView>
    </ScreenWrapperContainer>
  );
};
