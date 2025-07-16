/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { View, StyleSheet, ScrollView } from 'react-native';
import React, { PureComponent } from 'react';
import BigNumber from 'bignumber.js';

// Constants
import { SECONDARY_BUTTON, PRIMARY_BUTTON } from '../constants/buttons';
import { ICONS } from '../constants/icons';
import { WALLET_ROUTE } from '../constants/routes';
import { RESTRICTED_FEATURES } from '../constants/compliance';

// Components
import { AmountPickerGroup } from '../components/amount-picker-group';
import { BadgeHeader } from '../components/badge-header';
import { TopPadding } from '../components/atoms/top-padding';
import { NavBarContainer } from '../containers/nav-bar';
import { MainDetail } from '../components/main-detail';
import { Button } from '../components/atoms/button';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Utils
import { formatMsatToSat } from '../utils/amounts';
import { isIphoneX } from '../utils/iphone-x';
import { backHandler } from '../utils/backHandler';
import { goBack, navigate } from '../router/navigation-service';

// Services
import { mSatsToCurrency } from '../services/currency';

// Types
import { ComplianceConfigType } from '../types/wallet/status-config';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    paddingBottom: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingBottom: isIphoneX() ? 35 : 15,
  },
});

type Props = {
  theme: Record<string, any>;
  route: Record<string, any>;
  wallet: Record<string, any>;
  account: Record<string, any>;
  keyboard: Record<string, any>;
  complianceConfig: ComplianceConfigType;
  currencyCode: string;
  navigation: Record<string, any>;
  createInvoice: (...args: Array<any>) => any;
  resetKeyboardForm: (...args: Array<any>) => any;
  handleLoadCustomAmountPicker: (...args: Array<any>) => any;
};

type State = {
  chosenAmount: string;
  hasChosenAmount: boolean;
  hasSameMinMaxAmounts: boolean;
  displayLabel: string;
};

export class LNURLWithdrawScreen extends PureComponent<Props, State> {
  constructor(props: Props) {
    super(props);
    const {
      route: { params },
    } = props;
    const bnMinAmount = new BigNumber(params.data.minWithdrawable);
    const bnMaxAmount = new BigNumber(params.data.maxWithdrawable);
    const hasSameMinMaxAmounts = bnMinAmount.isEqualTo(bnMaxAmount);
    this.state = {
      hasChosenAmount: hasSameMinMaxAmounts,
      hasSameMinMaxAmounts,
      chosenAmount: hasSameMinMaxAmounts ? bnMaxAmount.toString() : '',
      displayLabel: '',
    };
  }

  async componentDidMount() {
    const value = await mSatsToCurrency(Number(this.state.chosenAmount));
    this.setState({
      displayLabel: value,
    });
    backHandler.addEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  async componentWillUnmount() {
    backHandler.removeEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  onBackButtonPressAndroid = () => {
    goBack();
    return true;
  };

  async componentDidUpdate(nextProps: Props) {
    const {
      keyboard: { isFormSubmitted },
      complianceConfig,
    } = this.props;

    if (!complianceConfig[RESTRICTED_FEATURES.LNURL_WITHDRAW]) {
      navigate(WALLET_ROUTE);
    }

    if (!isFormSubmitted && nextProps.keyboard.isFormSubmitted !== isFormSubmitted) {
      // Turn into msats
      const amount = `${nextProps.keyboard.amount}000`;
      const bnAmount = new BigNumber(amount);
      const bnAmountStr = bnAmount.toString();
      this.setChosenAmount(bnAmountStr);
    }
  }

  setChosenAmount: (...args: Array<any>) => any = (val: string) => {
    const bnVal = new BigNumber(val);
    const bnValStr = bnVal.toString();
    this.setState(() => ({
      chosenAmount: bnValStr,
      hasChosenAmount: true,
    }));
  };
  resetChosenAmount: (...args: Array<any>) => any = () =>
    this.setState(() => ({
      chosenAmount: '',
      hasChosenAmount: false,
    }));
  close: (...args: Array<any>) => any = () => goBack();
  handleCustomAmount: (...args: Array<any>) => any = () => {
    const {
      handleLoadCustomAmountPicker,
      route: { params },
    } = this.props;
    handleLoadCustomAmountPicker(params);
  };
  lnurlWithdraw: (...args: Array<any>) => any = async () => {
    const { chosenAmount } = this.state;
    const {
      createInvoice,
      account: { data: accountData },
      route: { params },
    } = this.props;
    const description = params.data.defaultDescription || 'ZBD Withdrawal';
    // Create Invoice With Params
    await createInvoice({
      description,
      amount: chosenAmount,
      LNURLData: params.data,
      isLNURLWithdrawal: true,
      walletId: accountData.userWalletId,
    });
  };
  renderActions: (...args: Array<any>) => any = () => {
    const { hasChosenAmount, hasSameMinMaxAmounts } = this.state;
    const {
      resetKeyboardForm,
      wallet: { isFetching },
    } = this.props;

    let cancelAction = () => this.close();

    if (hasSameMinMaxAmounts && hasChosenAmount) {
      cancelAction = () => this.close();
    }

    if (!hasSameMinMaxAmounts && hasChosenAmount) {
      cancelAction = () => {
        resetKeyboardForm();
        this.resetChosenAmount();
      };
    }

    return (
      <View style={styles.actions}>
        <Button isFluid label="Cancel" onPress={cancelAction} type={SECONDARY_BUTTON} />
        {hasChosenAmount && (
          <Button
            isFluid
            label="Confirm"
            icon={ICONS.CHECK}
            type={PRIMARY_BUTTON}
            isLoading={isFetching}
            onPress={this.lnurlWithdraw}
          />
        )}
      </View>
    );
  };
  renderNavBar: (...args: Array<any>) => any = () => (
    <NavBarContainer title="Receive" leftIconName={ICONS.ARROW_LEFT} leftIconOnPress={this.close} />
  );

  render(): any {
    const { chosenAmount, hasChosenAmount } = this.state;
    const {
      theme,
      route: { params },
    } = this.props;
    const { data } = params;
    const badgeLabel = hasChosenAmount ? 'Amount Details' : 'Choose Desired Amount';
    return (
      <ScreenWrapperContainer
        style={[
          styles.wrapper,
          {
            backgroundColor: theme.colors.lnurlWithdrawBackground,
          },
        ]}
      >
        {this.renderNavBar()}
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              backgroundColor: theme.colors.lnurlWithdrawBackground,
            },
          ]}
        >
          <TopPadding />
          <BadgeHeader label={badgeLabel} icon={ICONS.ARROW_DOWN} color={theme.colors.chargeTransaction} />
          {hasChosenAmount ? (
            <MainDetail label={'SATS'} value={formatMsatToSat(chosenAmount)} secondaryLabel={this.state.displayLabel} />
          ) : (
            <AmountPickerGroup
              minAmount={data.minWithdrawable}
              maxAmount={data.maxWithdrawable}
              setChosenAmount={this.setChosenAmount}
              handleCustomAmount={this.handleCustomAmount}
            />
          )}
        </ScrollView>
        {this.renderActions()}
      </ScreenWrapperContainer>
    );
  }
}
