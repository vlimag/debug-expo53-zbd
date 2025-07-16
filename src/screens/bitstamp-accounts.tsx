/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { PureComponent } from 'react';
import BigNumber from 'bignumber.js';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SectionTitle } from '../components/section-title';
import { Button } from '../components/atoms/button';
import { TopPadding } from '../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TransactionListItemContainer } from '../containers/transaction-list-item';
import { NavBarContainer } from '../containers/nav-bar';
import { BITSTAMP_TOP_UP_CONFIRM_ROUTE, TRANSACTION_DETAILS_ROUTE, BITSTAMP_TOPUP_ROUTE } from '../constants/routes';
import { ICONS } from '../constants/icons';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { colors, typo, spacing, vars } from '../theme';
import { alert } from '../utils/alert';
import { btcToSat, btcToMostAppropriate, satsToFiat } from '../utils/amounts';
import { goBack } from '../router/navigation-service';
import { BITSTAMP_ACCOUNTS_SCREEN_WRAPPER_ID } from '../constants/tests';
import { backHandler } from '../utils/backHandler';

const PAGE_TITLE = 'Bitstamp:Bitstamp';
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: colors.offWhite2,
  },
  content: {
    backgroundColor: colors.offWhite2,
    paddingBottom: 5 * spacing.base,
  },
  loaderWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4 * spacing.base,
  },
  overallDetailsWrapper: {
    paddingBottom: 20,
  },
  row: {
    paddingTop: 12.5,
    paddingHorizontal: 3.5 * spacing.base,
  },
  information: {
    fontSize: typo.size.small,
    paddingBottom: spacing.base,
    paddingTop: spacing.base,
    fontFamily: typo.main.regular,
    lineHeight: 1.5 * typo.size.small,
    paddingHorizontal: 3 * spacing.base,
    letterSpacing: typo.letterSpacing.loose,
  },
  topCTAButtonContainer: {
    paddingTop: 3.5 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
  },
  ctaButtonWrapper: {
    paddingHorizontal: 2.25 * spacing.base,
    paddingVertical: 1.25 * spacing.base,
    marginBottom: 1.5 * spacing.base,
  },
  ctaContentStyles: {
    justifyContent: 'space-between',
    paddingHorizontal: 0,
    flex: 1,
  },
  topCTALeftButtonWrapper: {},
  topCTARightButtonWrapper: {},
  ctaButtonLabel: {
    fontFamily: typo.main.bold,
    fontSize: typo.size.medium3,
    textAlign: 'right',
  },
  ctaButtonPriceLabel: {
    textAlign: 'right',
    fontSize: typo.size.tiny,
    fontFamily: typo.main.semiBold,
    color: colors.lightGray3,
  },
  ctaBitstampBorder: {
    borderBottomColor: colors.bitstampGreen,
    borderBottomWidth: 4,
  },
  emptyText: {
    fontSize: typo.size.small,
    fontFamily: typo.main.regular,
    letterSpacing: typo.letterSpacing.looser,
  },
  emptyWrapper: {
    paddingVertical: 4 * spacing.base,
    paddingHorizontal: 3.25 * spacing.base,
    borderBottomWidth: vars.borderWidth,
  },
});

type Props = {
  fiat: Record<string, any>;
  theme: Record<string, any>;
  wallet: Record<string, any>;
  account: Record<string, any>;
  bitstamp: Record<string, any>;
  navigation: Record<string, any>;
  fetchBitstampUser: (...args: Array<any>) => any;
  fetchRecentBitstampTxs: (...args: Array<any>) => any;
  goToTransactionDetails: (...args: Array<any>) => any;
};

export class BitstampAccountsScreen extends PureComponent<Props> {
  async componentDidMount() {
    const {
      fetchBitstampUser,
      fetchRecentBitstampTxs,
      bitstamp: { isFetching: isFetchingBTSData },
    } = this.props;

    if (!isFetchingBTSData) {
      fetchBitstampUser();
    }

    fetchRecentBitstampTxs();
    backHandler.addEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  async componentWillUnmount() {
    backHandler.removeEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  onBackButtonPressAndroid = () => {
    goBack();
    return true;
  };
  handleConfirm: (...args: Array<any>) => any = (amount: number) => {
    const {
      navigation: { navigate },
    } = this.props;
    navigate(BITSTAMP_TOP_UP_CONFIRM_ROUTE, {
      amount,
    });
  };
  goToTransaction: (...args: Array<any>) => any = (transaction: Record<string, any>) => {
    const {
      navigation: { navigate },
      goToTransactionDetails,
    } = this.props;
    goToTransactionDetails(transaction);
    navigate(TRANSACTION_DETAILS_ROUTE, transaction);
  };
  goToTopUp: (...args: Array<any>) => any = () => {
    const {
      navigation: { navigate },
    } = this.props;
    navigate(BITSTAMP_TOPUP_ROUTE);
  };
  handleQuotaPress: (...args: Array<any>) => any = (btcAmount: number, usdAmount: any) => {
    const formatSatsAmount = new BigNumber(btcToSat(btcAmount)).toFormat();
    alert({
      title: 'Daily Quota',
      description: `You have ${formatSatsAmount} satoshis (${usdAmount}) left of your daily transfer quota. Contact support to learn more.`,
    });
  };
  handleBalancePress: (...args: Array<any>) => any = (btcValue, usdValue) => {
    alert({
      title: 'Total Balance',
      description: `Total BTC balance on your Bitstamp accounts, ${btcValue} roughly equivalent to ${usdValue}.`,
    });
  };

  render(): any {
    const {
      theme,
      fiat: {
        data: { price },
      },
      bitstamp: { user: btsUser },
      wallet: {
        data: { btsTransactions },
      },
    } = this.props;
    // Handles loading state for top Bitstam overall account information
    let totalBalanceDisplay;
    let dailyQuotaDisplay;
    let totalBalanceUsd;
    let dailyQuotaUsd;
    let dailyQuotaBTC;
    let dailyQuotaSats;
    let totalBalanceSats;

    if (btsUser) {
      const { btcAvailable, availableQuotas } = btsUser;
      const btcAvailableInt = new BigNumber(btcAvailable);
      totalBalanceSats = btcAvailableInt.multipliedBy(100000000);
      totalBalanceUsd = satsToFiat(price, totalBalanceSats);
      totalBalanceDisplay = btcAvailableInt.isEqualTo(0) ? '0' : btcToMostAppropriate(btcAvailable);
      dailyQuotaBTC = new BigNumber(availableQuotas.daily) || 0;
      dailyQuotaSats = btcToSat(dailyQuotaBTC);
      dailyQuotaUsd = satsToFiat(price, dailyQuotaSats);
      dailyQuotaDisplay = new BigNumber(dailyQuotaBTC).isEqualTo(0) ? '0' : btcToMostAppropriate(dailyQuotaBTC);
    }

    // disable the button if avaiable balance or quota is 0
    const isTopupDisabled = new BigNumber(totalBalanceSats).isEqualTo(0) || new BigNumber(dailyQuotaSats).isEqualTo(0);
    return (
      <ScreenWrapperContainer
        testID={BITSTAMP_ACCOUNTS_SCREEN_WRAPPER_ID}
        style={[
          styles.wrapper,
          {
            backgroundColor: theme.colors.bitstampAccountsBackground,
          },
        ]}
      >
        <NavBarContainer title={PAGE_TITLE} leftIconName={ICONS.ARROW_LEFT} leftIconOnPress={goBack} />
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              backgroundColor: theme.colors.bitstampAccountsBackground,
            },
          ]}
        >
          <TopPadding />
          <View style={styles.overallDetailsWrapper}>
            <View style={styles.topCTAButtonContainer}>
              <Button
                wrapperStyles={styles.ctaButtonWrapper}
                contentStyles={styles.ctaContentStyles}
                onPress={() => this.handleBalancePress(totalBalanceDisplay, totalBalanceUsd)}
              >
                <View style={styles.topCTALeftButtonWrapper}>
                  <Text style={[styles.ctaButtonLabel, styles.ctaBitstampBorder]}>Balance:</Text>
                </View>
                <View style={styles.topCTARightButtonWrapper}>
                  <Text style={styles.ctaButtonLabel}>{totalBalanceDisplay}</Text>
                  <Text style={styles.ctaButtonPriceLabel}>{totalBalanceUsd}</Text>
                </View>
              </Button>
              <Button
                wrapperStyles={styles.ctaButtonWrapper}
                contentStyles={styles.ctaContentStyles}
                onPress={() => this.handleQuotaPress(dailyQuotaBTC, dailyQuotaUsd)}
              >
                <View style={styles.topCTALeftButtonWrapper}>
                  <Text style={styles.ctaButtonLabel}>Quota:</Text>
                </View>
                <View style={styles.topCTARightButtonWrapper}>
                  <Text style={styles.ctaButtonLabel}>{dailyQuotaDisplay}</Text>
                  <Text style={styles.ctaButtonPriceLabel}>{dailyQuotaUsd}</Text>
                </View>
              </Button>
              <Button
                label="Top Up from Bitstamp"
                type={PRIMARY_BUTTON}
                onPress={this.goToTopUp}
                isDisabled={isTopupDisabled}
              />
            </View>
          </View>
          <SectionTitle label={'Recent Top-Ups'} />
          <>
            {btsTransactions.length === 0 ? (
              <View
                style={[
                  styles.emptyWrapper,
                  {
                    borderBottomColor: theme.colors.listItemBorder,
                    backgroundColor: theme.colors.listItemBackground,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.emptyText,
                    {
                      color: theme.colors.listItemText,
                    },
                  ]}
                >
                  No Bitstamp top ups yet.
                </Text>
              </View>
            ) : (
              <>
                {(btsTransactions || []).map((trx) => (
                  <TransactionListItemContainer {...trx} key={trx.id} onPress={() => this.goToTransaction(trx)} />
                ))}
              </>
            )}
          </>
        </ScrollView>
      </ScreenWrapperContainer>
    );
  }
}
