/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { ActivityIndicator, StyleSheet, View, ScrollView, Linking } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import React, { PureComponent } from 'react';
import BigNumber from 'bignumber.js';
import moment from 'moment';

// Components
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { DetailListItem } from '../components/detail-list-item';
import { TopPadding } from '../components/atoms/top-padding';
import { BadgeHeader } from '../components/badge-header';
import { NavBarContainer } from '../containers/nav-bar';
import { MainDetail } from '../components/main-detail';
import { Button } from '../components/atoms/button';

// Utils
import { formatMsatToSat } from '../utils/amounts';
import { goBack, navigator, navigate } from '../router/navigation-service';
import { decodeInvoice } from '../utils/invoices';
import { isIphoneX } from '../utils/iphone-x';
import { alert } from '../utils/alert';
import { backHandler } from '../utils/backHandler';
import { toastError } from '../utils/toast';

// Constants
import { HOME_ROUTE, PAYMENT_SUCCESS_ROUTE, WALLET_ROUTE } from '../constants/routes';
import { SECONDARY_BUTTON, PRIMARY_BUTTON } from '../constants/buttons';
import { PAY_INVOICE_TIMEOUT } from '../constants/pay-invoice';
import { BOLT11_TYPE } from '../constants/invoices';
import { ICONS } from '../constants/icons';
import { RESTRICTED_FEATURES } from '../constants/compliance';

// Services
import { mSatsToCurrency } from '../services/currency';

// Types
import { PaymentType } from '../types/wallet/invoice';
import { ComplianceConfigType } from '../types/wallet/status-config';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    flexDirection: 'column',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  main: {
    flex: 1,
    width: '100%',
    paddingBottom: 20,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  details: {
    width: '100%',
    paddingBottom: 50,
  },
  actions: {
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingBottom: isIphoneX() ? 35 : 20,
  },
  loaderWrapper: {
    flex: 1,
    marginBottom: 60,
    justifyContent: 'center',
  },
});

type Props = {
  wallet: Record<string, any>;
  route: Record<string, any>;
  invoice: Record<string, any>;
  complianceConfig: ComplianceConfigType;
  navigation: Record<string, any>;
  payInvoice: (...args: Array<any>) => any;
  probeInvoice: (...args: Array<any>) => any;
  currencyCode: string;
  theme: Record<string, any>;
};

type State = {
  isDecoded: boolean;
  isLoading: boolean;
  invoiceDetails: Record<string, any>;
  isLoadingProbe: boolean;
  displayLabel: string;
  isAttemptingPayment: boolean;
  isPaid: boolean;
  probe: Record<string, any>;
};

export class PaymentDetailsScreen extends PureComponent<Props, State> {
  processTimeout: any = null;
  state: State = {
    probe: {},
    isLoading: true,
    isDecoded: false,
    invoiceDetails: {},
    isLoadingProbe: false,
    isAttemptingPayment: false,
    isPaid: false,
    displayLabel: '',
  };

  async componentDidMount() {
    await this.decodePayment();
    backHandler.addEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  componentWillUnmount() {
    this.endProcessTimeout();
    backHandler.removeEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  onBackButtonPressAndroid = () => {
    goBack();
    return true;
  };

  // If the user uses Deeplink to pay an invoice whilst on the payment success screen
  // after having just paid an invoice, the invoice should refresh to the new invoice
  async componentDidUpdate() {
    const {
      complianceConfig,
      route: { params },
    } = this.props;
    if (!this.state.invoiceDetails?.lnRequest) return;
    if (!params.data?.invoice) return;

    if (!complianceConfig[RESTRICTED_FEATURES.BOLT11_PAYMENT_DETAILS]) {
      navigate(WALLET_ROUTE);
    }

    if (this.state.invoiceDetails.lnRequest !== params.data.invoice) {
      this.setState({
        isPaid: false,
      });
      await this.decodePayment();
    }
  }

  startProcessTimeout: (...args: Array<any>) => any = () => {
    if (!this.processTimeout) {
      this.processTimeout = setTimeout(this.processPaymentTimeout, PAY_INVOICE_TIMEOUT);
    }
  };
  endProcessTimeout: (...args: Array<any>) => any = () => {
    if (this.processTimeout) {
      clearTimeout(this.processTimeout);
      this.processTimeout = null;
    }
  };
  processPaymentTimeout: (...args: Array<any>) => any = () => {
    const {
      navigation: { dispatch },
    } = this.props;
    alert({
      title: 'Processing',
      description: 'Your transaction is still processing. Please come back and check later.',
    });
    const resetToWalletRoute = navigator.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: HOME_ROUTE,
          },
        ],
      })
    );
    dispatch(resetToWalletRoute);
    navigate(HOME_ROUTE);
  };
  makePayment: (...args: Array<any>) => any = async () => {
    const {
      payInvoice,
      route: { params },
    } = this.props;
    const { data, type, returnLink } = params || {};
    const { isPaid } = this.state;

    if (isPaid) return false;

    this.startProcessTimeout();

    try {
      this.setState(() => ({
        isAttemptingPayment: true,
      }));
      const result = await payInvoice({
        invoice: data.invoice,
        type: type === BOLT11_TYPE ? PaymentType.Bolt11 : PaymentType.Lnurl,
      });

      if (result) {
        this.endProcessTimeout();
        navigate(PAYMENT_SUCCESS_ROUTE, { returnLink });
        this.setState(() => ({
          isAttemptingPayment: false,
          isPaid: true,
        }));
      }

      if (!result) {
        navigate(HOME_ROUTE);
        toastError('Payment failed. Please try again later.');
        if (returnLink) Linking.openURL(returnLink);
      }
    } catch (error) {
      this.endProcessTimeout();
      navigate(HOME_ROUTE);
      this.setState(() => ({
        isAttemptingPayment: false,
      }));
      alert({
        title: 'Cannot Pay',
        description: `Error: ${JSON.stringify(error.message)}`,
      });
    }
  };
  decodePayment: (...args: Array<any>) => any = async () => {
    const {
      probeInvoice,
      wallet: { data: walletData },
      route: { params },
    } = this.props;
    const invoiceDetails = decodeInvoice(params.data.invoice);

    if (!invoiceDetails || invoiceDetails === null) {
      alert({
        title: 'Invalid Request',
        description:
          '0 sat payment requests are not supported. Please try again with an invoice for a specified amount.',
      });
      navigate(HOME_ROUTE);
      return;
    }

    // Utility
    const setDecodedState = () =>
      this.setState(() => ({
        invoiceDetails,
        isLoading: false,
        isDecoded: true,
      }));

    const value = await mSatsToCurrency(Number(invoiceDetails.amount));
    this.setState({
      displayLabel: value,
    });
    // If invoice is already expired, Alert User and return
    const now = moment();
    const invoiceExpire = moment(invoiceDetails.lnExpiresAt);
    const isInvoiceExpired = now.isAfter(invoiceExpire);

    if (isInvoiceExpired) {
      setDecodedState();
      // Alert User of Invoice Expired
      alert({
        title: 'Invoice Expired',
        description: 'Cannot pay an expired invoice. Please try a new invoice.',
        actions: [
          {
            text: 'Ok',
            onPress: () => navigate(HOME_ROUTE),
          },
        ],
        options: {
          cancelable: false,
        },
      });
    }

    const bnInvoiceAmount = new BigNumber(invoiceDetails.amount);

    // If it's a 0 sat invoice
    if (bnInvoiceAmount.isLessThanOrEqualTo(0)) {
      // Alert User of not allowed
      alert({
        title: 'Request for 0 Sats',
        description:
          'This payment request cannot be processed as it does not have a defined amount. Try again with another request with an amount.',
        actions: [
          {
            text: 'Ok',
            onPress: () => navigate(HOME_ROUTE),
          },
        ],
        options: {
          cancelable: false,
        },
      });
    }

    // If insufficient funds
    const bnWalletBalance = new BigNumber(walletData.balance);
    const notEnoughFunds = bnInvoiceAmount.isGreaterThan(bnWalletBalance);
    const invoiceSatsStr = formatMsatToSat(bnInvoiceAmount.toString());

    if (!isInvoiceExpired && notEnoughFunds) {
      setDecodedState();
      // Alert User of not enough balance
      alert({
        title: 'Insufficient Balance',
        description: `You do not have enough funds to pay ${invoiceSatsStr} sats.`,
        actions: [
          {
            text: 'Ok',
            onPress: () => navigate(HOME_ROUTE),
          },
        ],
        options: {
          cancelable: false,
        },
      });
    }

    if (!isInvoiceExpired && !notEnoughFunds) {
      setDecodedState();
      await probeInvoice({
        invoice: params.data.invoice,
        amount: invoiceDetails && invoiceDetails.amount,
        destination: invoiceDetails && invoiceDetails.destination,
      });
    }
  };
  renderContents: (...args: Array<any>) => any = () => {
    const {
      theme,
      invoice: { isProbing, probe },
    } = this.props;
    const { invoiceDetails, isDecoded, isLoading } = this.state;
    // Datetime calculations
    let unit;
    let formattedDate;
    const now = moment(new Date());
    const expiryDate = moment(invoiceDetails.lnExpiresAt);
    const expiresDiffMin = now.diff(expiryDate, 'minutes');
    const expiresDiffHours = now.diff(expiryDate, 'hours');

    // Datetime formatting
    if (expiresDiffMin < 120) {
      formattedDate = expiryDate.diff(now, 'minutes');
      unit = expiresDiffMin === 1 ? 'minute' : 'minutes';
    } else {
      formattedDate = expiryDate.diff(now, 'hours');
      unit = expiresDiffHours === 1 ? 'hour' : 'hours';
    }

    // Datetime display
    let dateText = `${formattedDate} ${unit}`;

    if (formattedDate < 0) {
      dateText = 'Expired';
    }

    // Description
    let descriptionValue = invoiceDetails.description;

    // If the invoice uses descriptionHash instead, it can sometimes return `0` on the description
    // as well as returning null for description. Use descriptionHash instead
    if (
      descriptionValue === '' ||
      descriptionValue === '0' ||
      descriptionValue === null ||
      descriptionValue === undefined
    ) {
      descriptionValue = invoiceDetails.descriptionHash;
    }

    // Properties
    const details = [
      {
        label: 'Description',
        value: descriptionValue,
      },
      {
        label: 'Valid For',
        value: dateText,
      },
    ];
    // Probe formatting
    let probeFeeText = '---';
    // Use `safe_fee` instead of `fee` to handle msat differences
    // edit this
    const probeFee = probe && probe.totalFee;

    if (probeFee) {
      const probeSats = new BigNumber(probeFee).dividedBy(1000).toString();
      probeFeeText = probeFee === 1 ? `${probeSats} sat` : `${probeSats} sats`;
    }

    return (
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            backgroundColor: theme.colors.paymentDetailsBackground,
          },
        ]}
      >
        <TopPadding />
        <BadgeHeader label="Sending Payment" icon={ICONS.CORNER_RIGHT_UP} color={theme.colors.paymentTransaction} />
        <View style={styles.main}>
          {isLoading ? (
            <View style={styles.loaderWrapper}>
              <ActivityIndicator size={65} color={theme.colors.paymentDetailsLoader} />
            </View>
          ) : (
            <>
              <MainDetail
                label={'SATS'}
                value={formatMsatToSat(invoiceDetails.amount)}
                secondaryLabel={this.state.displayLabel}
              />
              {isDecoded && (
                <View style={styles.details}>
                  {details.map((item) => (
                    <DetailListItem {...item} key={item.label} />
                  ))}
                  <DetailListItem value={probeFeeText} isLoading={isProbing} label={'Estimated Fee'} />
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    );
  };
  renderNavBar: (...args: Array<any>) => any = () => (
    <NavBarContainer title="Payment" leftIconName={ICONS.ARROW_LEFT} leftIconOnPress={goBack} />
  );
  renderActions: (...args: Array<any>) => any = () => {
    const { theme } = this.props;
    const { isLoading, isAttemptingPayment } = this.state;
    return (
      <View
        style={[
          styles.actions,
          {
            backgroundColor: theme.colors.paymentDetailsBackground,
          },
        ]}
      >
        <Button isFluid label="Cancel" onPress={goBack} type={SECONDARY_BUTTON} />
        {!isLoading && (
          <Button
            isFluid
            icon="check"
            label="Confirm & Pay"
            type={PRIMARY_BUTTON}
            isDisabled={isLoading}
            isLoading={isAttemptingPayment}
            onPress={this.makePayment}
          />
        )}
      </View>
    );
  };

  render(): any {
    const { theme } = this.props;
    return (
      <ScreenWrapperContainer
        style={[
          styles.wrapper,
          {
            backgroundColor: theme.colors.paymentDetailsBackground,
          },
        ]}
      >
        {this.renderNavBar()}
        {this.renderContents()}
        {this.renderActions()}
      </ScreenWrapperContainer>
    );
  }
}
