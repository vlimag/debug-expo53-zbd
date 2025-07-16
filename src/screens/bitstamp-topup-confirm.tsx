/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { Platform, View, StyleSheet, Image, Text, ScrollView } from 'react-native';
import React, { PureComponent } from 'react';
import bitstampBInverseLogo from '../assets/images/integrations/bitstamp-b-inverse.png';
import bitstampBLogo from '../assets/images/integrations/bitstamp-b.png';
import { SECONDARY_BUTTON, PRIMARY_BUTTON } from '../constants/buttons';
import { NavBarContainer } from '../containers/nav-bar';
import { MainDetail } from '../components/main-detail';
import { PLATFORM_IOS } from '../constants/platform';
import { LIGHT_THEME } from '../constants/themes';
import { FIAT_UNIT } from '../constants/units';
import { typo, vars, spacing } from '../theme';
import { Button } from '../components/atoms/button';
import { isIphoneX } from '../utils/iphone-x';
import { ICONS } from '../constants/icons';
import { formatFiat, fiatToSatoshis, formatCommasOnly, satsToFiat } from '../utils/amounts';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';
import { goBack } from '../router/navigation-service';
import { BITSTAMP_TOPUP_CONFIRM_SCREEN_WRAPPER_ID } from '../constants/tests';
import { backHandler } from '../utils/backHandler';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    flexDirection: 'column',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    paddingHorizontal: 15,
    marginBottom: 15,
    alignItems: 'center',
    justifyContent: 'flex-end',
    // eslint-disable-next-line no-nested-ternary
    paddingBottom: isIphoneX() ? 20 : Platform.OS !== PLATFORM_IOS ? 0 : 0,
  },
  top: {
    width: '100%',
  },
  imageBadgeWrapper: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: vars.borderWidth,
    borderRadius: vars.borderRadius,
  },
  imageOutsideWrapper: {
    width: '100%',
    paddingTop: 15,
    paddingBottom: 25,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  imageBadgeHeader: {
    width: 22,
    height: 32,
  },
  imageBadgeText: {
    paddingTop: 10,
    marginBottom: -10,
    fontSize: typo.size.mini,
    textTransform: 'uppercase',
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
  contentTextWrapper: {
    width: '100%',
    paddingBottom: 20,
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
    paddingTop: 2 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
  },
  contentText: {
    paddingTop: 5,
    textAlign: 'center',
    fontSize: typo.size.small,
    fontFamily: typo.main.regular,
    lineHeight: 1.5 * typo.size.small,
    letterSpacing: typo.letterSpacing.loose,
  },
});

type Props = {
  fiat: Record<string, any>;
  theme: Record<string, any>;
  route: Record<string, any>;
  account: Record<string, any>;
  bitstamp: Record<string, any>;
  navigation: Record<string, any>;
  topUpBitstampAccount: (...args: Array<any>) => any;
};

export class BitstampTopupConfirmScreen extends PureComponent<Props> {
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
  renderActions: (...args: Array<any>) => any = () => {
    const {
      bitstamp: { isFetching },
    } = this.props;
    return (
      <View style={styles.actions}>
        <Button isFluid label="Cancel" type={SECONDARY_BUTTON} onPress={goBack} />
        <Button
          isFluid
          label="Confirm"
          type={PRIMARY_BUTTON}
          icon={ICONS.CHECK_CIRCLE}
          isLoading={isFetching}
          onPress={this.handleConfirmPress}
        />
      </View>
    );
  };
  handleConfirmPress: (...args: Array<any>) => any = async () => {
    const {
      topUpBitstampAccount,
      route: {
        params: { amount },
      },
    } = this.props;
    await topUpBitstampAccount(amount);
  };
  renderNavBar: (...args: Array<any>) => any = () => (
    <NavBarContainer title="Bitstamp:Confirm" leftIconName={ICONS.ARROW_LEFT} leftIconOnPress={goBack} />
  );

  render(): any {
    const {
      theme,
      fiat: {
        data: { price },
      },
      route: { params },
    } = this.props;
    const displayAmount =
      params.unit === FIAT_UNIT ? fiatToSatoshis(price, params.amount) : formatCommasOnly(params.amount);
    const displayLabel = params.unit === FIAT_UNIT ? formatFiat(params.amount) : satsToFiat(price, params.amount);
    return (
      <>
        <ScreenWrapperContainer
          testID={BITSTAMP_TOPUP_CONFIRM_SCREEN_WRAPPER_ID}
          style={[
            styles.wrapper,
            {
              backgroundColor: theme.colors.createInvoiceBackground,
            },
          ]}
        >
          {this.renderNavBar()}
          <ScrollView
            contentContainerStyle={[
              styles.content,
              {
                backgroundColor: theme.colors.createInvoiceBackground,
              },
            ]}
          >
            <TopPadding />
            <View
              style={[
                styles.top,
                {
                  backgroundColor: theme.colors.createInvoiceBackground,
                },
              ]}
            >
              <View style={styles.imageOutsideWrapper}>
                <View
                  style={[
                    styles.imageBadgeWrapper,
                    {
                      borderColor: theme.colors.badgeHeaderBorder,
                      backgroundColor: theme.colors.bitstampLogoBackground,
                    },
                  ]}
                >
                  <Image
                    style={styles.imageBadgeHeader}
                    source={theme.type === LIGHT_THEME ? bitstampBInverseLogo : bitstampBLogo}
                  />
                </View>
                <Text
                  style={[
                    styles.imageBadgeText,
                    {
                      color: theme.colors.badgeHeaderDescription,
                    },
                  ]}
                >
                  {'Top Up Bitstamp --> ZBD'}
                </Text>
              </View>
              <MainDetail label={'SATS'} value={displayAmount} secondaryLabel={displayLabel} />
              <View style={styles.contentTextWrapper}>
                <Text
                  style={[
                    styles.contentText,
                    {
                      color: theme.colors.lnurlPayText,
                    },
                  ]}
                >
                  You are about to transfer {displayAmount} satoshis from your Bitstamp account to your ZBD Wallet.
                  Verify details and confirm.
                </Text>
              </View>
            </View>
          </ScrollView>
          {this.renderActions()}
        </ScreenWrapperContainer>
      </>
    );
  }
}
