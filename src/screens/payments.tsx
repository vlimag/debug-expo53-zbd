/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { PureComponent } from 'react';
import BigNumber from 'bignumber.js';
import { View, StyleSheet } from 'react-native';

// Components
import { Keyboard } from '../components/keyboard';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { BottomActions } from '../components/bottom-actions';

// Constants
import { PAY_REQUEST_ROUTE } from '../constants/routes';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { FIAT_UNIT } from '../constants/units';
import { ICONS } from '../constants/icons';
import {
  ZERO,
  PAY_REQUEST_KEYBOARD_TYPE,
  PEER_PAYMENT_KEYBOARD_TYPE,
  CREATE_INVOICE_KEYBOARD_TYPE,
  WITHDRAW_REQUEST_KEYBOARD_TYPE,
} from '../constants/keyboard';
import { typo, vars, spacing } from '../theme';

// Services
import { mSatsToCurrency, currencyToMsats } from '../services/currency';

// Utils
import { isIphoneX } from '../utils/iphone-x';
import { toastError } from '../utils/toast';
import { formatFiatValueToCurrency, msatToSat } from '../utils/amounts';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { goBack } from '../router/navigation-service';
import { PAY, PAY_TITLE, REQUEST_TITLE } from '../constants/payments';
import { backHandler } from '../utils/backHandler';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  keyboardWrapper: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    marginBottom: isIphoneX() ? 125 : 90,
  },
  itemWrapper: {
    borderWidth: 0.5,
    width: '33.3%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flex: 1,
    bottom: isIphoneX() ? 20 : 0,
    position: 'absolute',
    justifyContent: 'flex-end',
  },
  amountWrapper: {
    flex: 1,
    width: '100%',
    minHeight: 120,
    flexWrap: 'nowrap',
    alignItems: 'center',
    position: 'relative',
    justifyContent: 'center',
    borderBottomWidth: vars.borderWidth,
    paddingHorizontal: 2 * spacing.base,
  },
  amountText: {
    lineHeight: 92,
    letterSpacing: -3,
    fontFamily: typo.main.bold,
  },
  unitText: {
    marginTop: -3,
    fontSize: typo.size.small,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
  minMaxWrapper: {
    left: 20,
    right: 20,
    bottom: 10,
    display: 'flex',
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  minWrapper: {
    display: 'flex',
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  maxWrapper: {
    display: 'flex',
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  minMaxLabel: {
    fontSize: typo.size.tiny,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
  minMaxValue: {
    marginTop: 3,
    fontSize: typo.size.medium,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
});

type Props = {
  theme: Record<string, any>;
  route: Record<string, any>;
  wallet: Record<string, any>;
  loading: boolean;
  keyboard: Record<string, any>;
  navigation: Record<string, any>;
  currencyCode: string;
  setKeyboardAmount: (...args: Array<any>) => any;
  resetKeyboardData: (...args: Array<any>) => any;
  toggleKeyboardUnit: (...args: Array<any>) => any;
  deleteKeyboardAmount: (...args: Array<any>) => any;
  clearPeerPaymentSearch: (...args: Array<any>) => any;
  resetKeyboardFormStatus: (...args: Array<any>) => any;
  setPeerPaymentPageTitlePay: (...args: Array<any>) => any;
  setPeerPaymentPageTitleRequest: (...args: Array<any>) => any;
  handlePayRequestKeyboardSubmit: (...args: Array<any>) => any;
  handleWithdrawRequestKeyboardSubmit: (...args: Array<any>) => any;
  clickPaymentRequest: (...args: Array<any>) => any;
};

type State = {
  shouldShake: boolean;
  loading?: boolean;
  convertedAmount?: number;
};

export class PaymentsScreen extends PureComponent<Props, State> {
  state: State = {
    shouldShake: false,
  };
  close: (...args: Array<any>) => any = () => {
    const { clearPeerPaymentSearch, resetKeyboardData } = this.props;
    goBack();
    clearPeerPaymentSearch();
    setTimeout(() => {
      resetKeyboardData();
    }, 250);
  };
  onBackButtonPressAndroid = () => {
    goBack();
    return true;
  };

  async componentDidMount() {
    backHandler.addEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  componentWillUnmount() {
    const { clearPeerPaymentSearch } = this.props;
    clearPeerPaymentSearch();
    backHandler.removeEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  handlePayRequestKeyboardSubmit: (...args: Array<any>) => any = () => {
    const {
      keyboard: { amount, payload },
      handlePayRequestKeyboardSubmit,
    } = this.props;
    const response = handlePayRequestKeyboardSubmit(amount, payload.data.minSendable, payload.data.maxSendable);

    if (response && response.shake) {
      this.setState({
        shouldShake: true,
      });
    }
  };
  handleWithdrawRequestKeyboardSubmit: (...args: Array<any>) => any = () => {
    const {
      keyboard: { amount, payload },
      handleWithdrawRequestKeyboardSubmit,
    } = this.props;
    const response = handleWithdrawRequestKeyboardSubmit(
      amount,
      payload.data.minWithdrawable,
      payload.data.maxWithdrawable
    );

    if (response && response.shake) {
      this.setState({
        shouldShake: true,
      });
    }
  };
  handlePayRequestInvoiceSubmit: (...args: Array<any>) => any = async () => {
    this.setState({
      loading: true,
    });
    const {
      navigation: { navigate },
      keyboard: { unit, amount },
    } = this.props;
    const LENGTH_SATOSHIS = 6; // 999,999 satoshis

    if (amount === ZERO) {
      this.setState({
        shouldShake: true,
      });
    } else {
      let satsAmount;
      let inLocalCurrency;

      if (unit === FIAT_UNIT) {
        inLocalCurrency = formatFiatValueToCurrency(amount, this.props.currencyCode);

        if (this.state.convertedAmount) {
          satsAmount = this.state.convertedAmount;
        } else {
          satsAmount = await currencyToMsats(amount);
        }

        if (msatToSat(satsAmount).toString().length > LENGTH_SATOSHIS) {
          toastError('Amount exceeds the limit');
          this.setState({
            loading: false,
          });
          return;
        }
      } else {
        const sats = new BigNumber(amount);
        const millisats = sats.multipliedBy(1000).toString(10);
        inLocalCurrency = await mSatsToCurrency(Number(millisats));
        satsAmount = millisats;
      }

      navigate(PAY_REQUEST_ROUTE, {
        amount: satsAmount,
        inLocalCurrency,
      });
      this.setState({
        loading: false,
      });
    }
  };
  renderActions: (...args: Array<any>) => any = (params) => {
    const {
      setPeerPaymentPageTitlePay,
      setPeerPaymentPageTitleRequest,
      clickPaymentRequest,
      keyboard: { kind },
      wallet: {
        data: { balance },
      },
    } = this.props;
    let action = this.handlePayRequestInvoiceSubmit;

    switch (kind) {
      case CREATE_INVOICE_KEYBOARD_TYPE:
        action = this.handlePayRequestInvoiceSubmit;
        break;

      case PAY_REQUEST_KEYBOARD_TYPE:
        action = this.handlePayRequestKeyboardSubmit;
        break;

      case WITHDRAW_REQUEST_KEYBOARD_TYPE:
        action = this.handleWithdrawRequestKeyboardSubmit;
        break;

      default:
        action = this.handlePayRequestInvoiceSubmit;
        break;
    }

    if (
      kind === PAY_REQUEST_KEYBOARD_TYPE ||
      kind === WITHDRAW_REQUEST_KEYBOARD_TYPE ||
      kind === PEER_PAYMENT_KEYBOARD_TYPE
    ) {
      return (
        <BottomActions
          isFixed
          isVertical={false}
          hasTwoButtons={false}
          buttonOneLabel="Submit"
          buttonOneType={PRIMARY_BUTTON}
          buttonOneIcon={ICONS.CHECK_CIRCLE}
          buttonOneOnPress={action}
        />
      );
    }

    const onPressRequest = () => {
      clickPaymentRequest();
      setPeerPaymentPageTitleRequest();
      return action();
    };

    const onPressPay = async () => {
      const {
        wallet: { data },
        keyboard: { unit, amount },
      } = this.props;
      this.setState({
        loading: true,
      });
      let satsAmount;

      if (unit === FIAT_UNIT) {
        satsAmount = await currencyToMsats(amount);
        this.setState({
          convertedAmount: satsAmount,
        });
      }

      const bnAmount = satsAmount ? satsAmount : new BigNumber(amount).multipliedBy(1000);
      const userHasEnoughFunds = new BigNumber(data.balance).isGreaterThanOrEqualTo(bnAmount);

      if (!userHasEnoughFunds) {
        this.setState({
          shouldShake: true,
        });
        this.setState({
          loading: false,
        });
        toastError('Not enough funds in Wallet.');
      } else {
        setPeerPaymentPageTitlePay();
        return action();
      }
    };

    return params?.type ? (
      <BottomActions
        isFixed
        buttonOneIsDisabled={params.type === PAY && !parseInt(balance) ? true : false}
        isVertical={false}
        buttonOneLabel={params.type === PAY ? PAY_TITLE : REQUEST_TITLE}
        buttonOneType={PRIMARY_BUTTON}
        buttonOneOnPress={params.type === PAY ? onPressPay : onPressRequest}
        buttonOneIsLoading={this.state.loading}
      />
    ) : (
      <BottomActions
        isFixed
        hasTwoButtons
        isVertical={false}
        buttonTwoLabel={PAY_TITLE}
        buttonTwoType={PRIMARY_BUTTON}
        buttonTwoOnPress={onPressPay}
        buttonTwoIcon={ICONS.CORNER_RIGHT_UP}
        buttonOneLabel={REQUEST_TITLE}
        buttonOneType={PRIMARY_BUTTON}
        buttonOneIcon={ICONS.CORNER_RIGHT_DOWN}
        buttonOneOnPress={onPressRequest}
        buttonOneIsLoading={this.state.loading}
      />
    );
  };
  handleTitle = () => {
    const {
      route: { params },
    } = this.props;
    return params.type === PAY ? 'Payment Amount' : 'Request Amount';
  };
  renderNavBar: (...args: Array<any>) => any = () => {
    const {
      keyboard: { kind },
      route: { params },
    } = this.props;
    let title;

    switch (kind) {
      case CREATE_INVOICE_KEYBOARD_TYPE:
        title = params?.type ? this.handleTitle() : 'Request or Pay';
        break;

      case PAY_REQUEST_KEYBOARD_TYPE:
      case PEER_PAYMENT_KEYBOARD_TYPE:
      case WITHDRAW_REQUEST_KEYBOARD_TYPE:
        title = 'Choose Amount';
        break;

      default:
        title = params?.type ? this.handleTitle() : 'Request or Pay';
        break;
    }

    return <NavBarContainer title={title} leftIconName={ICONS.ARROW_LEFT} leftIconOnPress={this.close} />;
  };
  setShouldShake: (...args: Array<any>) => any = (bool: boolean) =>
    this.setState({
      shouldShake: bool,
    });

  render(): any {
    const {
      theme,
      resetKeyboardData,
      keyboard: { unit, amount, payload, label },
      setKeyboardAmount,
      toggleKeyboardUnit,
      deleteKeyboardAmount,
      route: { params },
    } = this.props;
    const { shouldShake } = this.state;
    return (
      <ScreenWrapperContainer
        style={[
          styles.wrapper,
          {
            backgroundColor: theme.colors.requestBackground,
          },
        ]}
      >
        {this.renderNavBar()}
        <TopPadding />
        <Keyboard
          unit={unit}
          label={label}
          theme={theme}
          amount={amount}
          payload={payload}
          shouldShake={shouldShake}
          setShouldShake={this.setShouldShake}
          resetKeyboardData={resetKeyboardData}
          setKeyboardAmount={setKeyboardAmount}
          toggleKeyboardUnit={toggleKeyboardUnit}
          deleteKeyboardAmount={deleteKeyboardAmount}
        />
        <View style={styles.actions}>{this.renderActions(params)}</View>
      </ScreenWrapperContainer>
    );
  }
}
