/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { View, Platform, StyleSheet, ScrollView, Share } from 'react-native';
import { DefaultTheme } from 'styled-components/native';
import React, { PureComponent } from 'react';

// Constants
import { DANGER_BUTTON } from '../constants/buttons';
import { PLATFORM_IOS } from '../constants/platform';
import { ICONS } from '../constants/icons';

// Services
import { mSatsToCurrency } from '../services/currency';

// Components
import { DetailListItem } from '../components/detail-list-item';
import { BottomActions } from '../components/bottom-actions';
import { SectionTitle } from '../components/section-title';
import { BadgeHeader } from '../components/badge-header';
import { MainDetail } from '../components/main-detail';
import { TopPadding } from '../components/atoms/top-padding';
import { NavBarContainer } from '../containers/nav-bar';

// Utils
import { backHandler } from '../utils/backHandler';
import { formatMsatToSat } from '../utils/amounts';
import { toastError, toastSuccess } from '../utils/toast';
import { getListItemDetails } from '../utils/list-item';
import { formatDateTimeFull } from '../utils/datetime';
import { saveToClipboard } from '../utils/clipboard';
import { isIphoneX } from '../utils/iphone-x';
import { alert } from '../utils/alert';
import { goBack } from '../router/navigation-service';

// Types
import { ButtonTypes } from '../types/components/atoms/button';

const PAGE_TITLE = 'Voucher';
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    flexDirection: 'column',
    // eslint-disable-next-line no-nested-ternary
    paddingTop: isIphoneX() ? 45 : Platform.OS !== PLATFORM_IOS ? 0 : 20,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  detailWrapper: {
    width: '100%',
  },
  details: {
    width: '100%',
    paddingBottom: 30,
  },
});

type Props = {
  route: Record<string, any>;
  theme: DefaultTheme;
  appSetting: Record<string, any>;
  navigation: Record<string, any>;
  currencyCode: string;
  revokeVoucher: (...args: Array<any>) => any;
};

type State = {
  isRevoking: boolean;
  fiatValue?: string;
};

export class VoucherDetailsScreen extends PureComponent<Props, State> {
  state: State = {
    isRevoking: false,
  };

  async componentWillUnmount() {
    backHandler.removeEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  onBackButtonPressAndroid = () => {
    goBack();
    return true;
  };
  copyToClipboard: (...args: Array<any>) => any = async () => {
    const {
      route: { params },
    } = this.props;
    const { voucher } = params;
    await saveToClipboard(voucher.code);
    toastSuccess('Copied voucher to clipboard.');
  };
  handleShare: (...args: Array<any>) => any = async () => {
    const {
      route: { params },
    } = this.props;
    const { voucher } = params;
    const message = `Use code ${voucher.code} to redeem ${formatMsatToSat(
      voucher.amount
    )} sats in the ZBD app. Get started at https://zbd.gg`;

    try {
      const result = await Share.share({
        message,
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
        } else {
          // shared
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
      }
    } catch (error) {
      toastError('Sharing did not work. Please try again.');
    }
  };
  handleRevokeClick: (...args: Array<any>) => any = async () => {
    const {
      revokeVoucher,
      route: { params },
    } = this.props;
    const {
      voucher: { code, walletId, amount },
    } = params;
    alert({
      title: 'Revoke Voucher',
      description: `Are you sure you wish to revoke this voucher for ${formatMsatToSat(
        amount
      )} satoshis? This action cannot be undone.`,
      actions: [
        // Cancel option just closes the alert
        {
          style: 'cancel',
          text: 'Not Now',
          onPress: () => {},
        }, // Positive option attempts to revoke Voucher
        {
          text: 'Yes',
          onPress: async () => {
            this.setState(() => ({
              isRevoking: true,
            }));
            await revokeVoucher({
              code,
              walletId,
            });
          },
        },
      ],
    });
  };

  async componentDidMount() {
    const {
      route: {
        params: { voucher },
      },
    } = this.props;
    const value = await mSatsToCurrency(voucher.amount);
    this.setState({
      fiatValue: value,
    });
    backHandler.addEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  render(): any {
    const { isRevoking } = this.state;
    const {
      theme,
      currencyCode,
      route: { params },
    } = this.props;
    const { voucher, transaction } = params;
    const transactionDetails = getListItemDetails(transaction.type, transaction.status, theme);
    const isValidVoucher = voucher && !voucher.redeemedAt && !voucher.revokedAt;
    let status = 'Valid';
    let badgeText = 'Issued Voucher';

    if (voucher.revokedAt) {
      status = 'Revoked';
      badgeText = 'Revoked Voucher';
    }

    if (voucher.redeemedAt) {
      status = 'Redeemed';
      badgeText = 'Redeemed Voucher';
    }

    const itemDetails = [
      {
        label: 'Description',
        value: voucher.description,
      },
      {
        label: 'Status',
        value: status,
      },
      {
        label: 'Amount (Satoshis)',
        value: formatMsatToSat(voucher.amount),
      },
      {
        label: `Value (${currencyCode})`,
        value: this.state.fiatValue,
      },
      {
        label: 'Date/Time',
        value: formatDateTimeFull(transaction.created_at),
      },
    ];
    return (
      <View
        style={[
          styles.wrapper,
          {
            backgroundColor: theme.colors.singleVoucherBackground,
          },
        ]}
      >
        <NavBarContainer
          title={PAGE_TITLE}
          leftIconName={ICONS.ARROW_LEFT}
          leftIconOnPress={goBack}
          leftIconColor={theme.colors.textPrimary}
          navbarWrapperStyles={{
            borderBottomWidth: 0,
          }}
        />
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              backgroundColor: theme.colors.singleVoucherBackground,
            },
          ]}
        >
          <TopPadding />
          <BadgeHeader label={badgeText} icon={transactionDetails.iconName} color={transactionDetails.bgColor} />
          <MainDetail hideOnPress isNotNumbers value={voucher.code} hiddenOnRender={isValidVoucher} />
          <View style={styles.detailWrapper}>
            <SectionTitle label={'Details'} />
          </View>
          <View style={styles.details}>
            {(itemDetails || []).map((item) => (
              <DetailListItem {...item} key={item.label} />
            ))}
          </View>
          <View style={styles.detailWrapper}>
            {isValidVoucher && (
              <BottomActions
                isFixed
                isVertical
                hasTwoButtons={false}
                buttonOneType={DANGER_BUTTON}
                buttonOneOnPress={this.handleRevokeClick}
                buttonOneLabel="Revoke"
                buttonOneIsLoading={isRevoking}
                buttonOneIcon={ICONS.X_CIRCLE}
              />
            )}
          </View>
        </ScrollView>
        {isValidVoucher && (
          <BottomActions
            isFixed
            isVertical={false}
            hasTwoButtons
            buttonTwoOnPress={this.handleShare}
            buttonTwoLabel="Share"
            buttonTwoIcon={ICONS.SHARE_2}
            buttonOneLabel="Copy"
            buttonTwoType={ButtonTypes.MAGIC_BLUE_BUTTON}
            buttonOneType={ButtonTypes.MAGIC_BLUE_BUTTON}
            buttonOneIcon={ICONS.COPY}
            buttonOneOnPress={this.copyToClipboard}
          />
        )}
      </View>
    );
  }
}
