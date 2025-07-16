/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { PureComponent } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import BigNumber from 'bignumber.js';
import { Button } from '../components/atoms/button';
import { NavBarContainer } from '../containers/nav-bar';
import { SectionTitle } from '../components/section-title';
import { BITSTAMP_TOP_UP_CONFIRM_ROUTE } from '../constants/routes';
import { TOP_UP_AMOUNTS, LOW_AMT } from '../constants/bitstamp';
import { ICONS } from '../constants/icons';
import { TERTIARY_BUTTON } from '../constants/buttons';
import { colors, typo, spacing } from '../theme';
import { btcToSat, satsToFiat, formatCommasOnly } from '../utils/amounts';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';
import { goBack } from '../router/navigation-service';
import { BITSTAMP_TOPUP_SCREEN_WRAPPER_ID } from '../constants/tests';
import { backHandler } from '../utils/backHandler';

const PAGE_TITLE = 'Bitstamp:Top Up';
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: colors.offWhite2,
  },
  content: {
    backgroundColor: colors.offWhite2,
    paddingBottom: 5 * spacing.base,
    flex: 1,
  },
  overallDetailsWrapper: {
    flex: 1,
    paddingTop: spacing.base,
    justifyContent: 'space-between',
  },
  buttonWrapper: {
    paddingHorizontal: 3 * spacing.base,
    marginTop: 2 * spacing.base,
  },
  topCTAButtonContainer: {
    paddingTop: 5.5 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
  },
  ctaButtonWrapper: {
    paddingHorizontal: 2.25 * spacing.base,
    paddingVertical: 1.25 * spacing.base,
    marginBottom: 1.5 * spacing.base,
  },
  ctaContentStyles: {
    justifyContent: 'center',
    paddingHorizontal: 0,
    flexDirection: 'column',
  },
  ctaButtonLabel: {
    fontFamily: typo.main.semiBold,
    fontSize: typo.size.medium3,
    color: colors.white,
  },
  ctaButtonPriceLabel: {
    fontFamily: typo.main.semiBold,
  },
  topContainer: {},
  bottomContainer: {},
  selectAmount: {
    paddingTop: 3 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
    fontSize: typo.size.medium3,
    fontFamily: typo.main.semiBold,
  },
  satsKey: {
    fontFamily: typo.main.semiBold,
    textAlign: 'center',
    paddingBottom: 2.5 * spacing.base,
    borderBottomWidth: 1,
  },
  information: {
    textAlign: 'center',
    fontSize: typo.size.small,
    fontFamily: typo.main.regular,
    lineHeight: 1.5 * typo.size.small,
    paddingHorizontal: 3 * spacing.base,
    letterSpacing: typo.letterSpacing.loose,
    paddingTop: 3 * spacing.base,
  },
});

type Props = {
  fiat: Record<string, any>;
  theme: Record<string, any>;
  account: Record<string, any>;
  bitstamp: Record<string, any>;
  navigation: Record<string, any>;
};

export class BitstampTopUpScreen extends PureComponent<Props> {
  async componentDidMount() {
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
  renderButton: (...args: Array<any>) => any = (amountSelected: Record<string, any>) => {
    const {
      theme,
      fiat: {
        data: { price },
      },
      bitstamp: { user: btsUser },
    } = this.props;
    const { value, label } = amountSelected;
    const { btcAvailable, availableQuotas } = btsUser;
    const btcAvailableInt = new BigNumber(btcAvailable);
    const totalBalanceSats = btcAvailableInt.multipliedBy(100000000);
    const dailyQuotaBTC = new BigNumber(availableQuotas.daily) || 0;
    const dailyQuotaSats = btcToSat(dailyQuotaBTC);
    // disable the button if avaiable balance or quota is less than it
    const isTopupDisabled =
      new BigNumber(totalBalanceSats).isLessThan(value) || new BigNumber(dailyQuotaSats).isLessThan(value);
    return (
      <Button
        key={`${price}-${label}`}
        type={TERTIARY_BUTTON}
        wrapperStyles={styles.ctaButtonWrapper}
        contentStyles={styles.ctaContentStyles}
        onPress={() => this.handleConfirm(value)}
        isDisabled={isTopupDisabled}
      >
        <Text
          style={[
            styles.ctaButtonLabel,
            {
              color: theme.colors.bitstampSelectAmountText,
            },
          ]}
        >
          {label} Sats
        </Text>
        <Text
          style={[
            styles.ctaButtonPriceLabel,
            {
              color: theme.colors.sectionTitleText,
            },
          ]}
        >
          {satsToFiat(price, value)}
        </Text>
      </Button>
    );
  };
  renderButtons: (...args: Array<any>) => any = () => {
    const {
      bitstamp: { user: btsUser },
    } = this.props;

    if (!btsUser) {
      return null;
    }

    const { btcAvailable } = btsUser;
    const btcAvailableInt = new BigNumber(btcAvailable);
    const totalBalanceSats = btcAvailableInt.multipliedBy(100000000);
    let buttons = TOP_UP_AMOUNTS;

    // swap the lowest amount button with the users remaining balance in bitstamp
    if (totalBalanceSats.isLessThan(LOW_AMT.value)) {
      buttons = [
        {
          label: formatCommasOnly(totalBalanceSats),
          value: totalBalanceSats.toNumber(),
        },
        TOP_UP_AMOUNTS[1],
        TOP_UP_AMOUNTS[2],
        TOP_UP_AMOUNTS[3],
      ];
    }

    return <View style={styles.buttonWrapper}>{buttons.map((amountVal) => this.renderButton(amountVal))}</View>;
  };

  render(): any {
    const {
      theme,
      fiat: {
        data: { price },
      },
    } = this.props;
    return (
      <ScreenWrapperContainer
        testID={BITSTAMP_TOPUP_SCREEN_WRAPPER_ID}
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
            <View style={styles.topContainer}>
              <SectionTitle noBorderBottom label="Select Amount" />
              {this.renderButtons()}
            </View>
            <View style={styles.bottomContainer}>
              <Text
                style={[
                  styles.satsKey,
                  {
                    color: theme.colors.sectionTitleText,
                    borderBottomColor: theme.colors.sectionTitleBorderBottom,
                  },
                ]}
              >
                1,000 sats = {satsToFiat(price, 1000)}
              </Text>
              <Text
                style={[
                  styles.information,
                  {
                    color: theme.colors.sectionTitleText,
                  },
                ]}
              >
                Transfer BTC from Bitstamp: Select an amount above to make it immediately available on your ZBD wallet.
              </Text>
            </View>
          </View>
        </ScrollView>
      </ScreenWrapperContainer>
    );
  }
}
