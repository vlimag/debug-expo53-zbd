/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { View, Text, Image, TextInput, StyleSheet } from 'react-native';
import React, { PureComponent } from 'react';
import BigNumber from 'bignumber.js';
import parseURL from 'url-parse';
import psl from 'psl';

// Constants
import { SECONDARY_BUTTON, PRIMARY_BUTTON } from '../constants/buttons';
import { colors, vars, typo, spacing } from '../theme';
import { ICONS } from '../constants/icons';
import { WALLET_ROUTE } from '../constants/routes';
import { RESTRICTED_FEATURES } from '../constants/compliance';

// Services
import { mSatsToCurrency } from '../services/currency';

// Components
import { KeyboardScrollView } from '../components/keyboard-scroll-view';
import { AmountPickerGroup } from '../components/amount-picker-group';
import { AnimatedTouchable } from '../components/animated-touchable';
import { SectionTitle } from '../components/section-title';
import { BadgeHeader } from '../components/badge-header';
import { NavBarContainer } from '../containers/nav-bar';
import { MainDetail } from '../components/main-detail';
import { Button } from '../components/atoms/button';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';

// Utils
import { formatMsatToSat } from '../utils/amounts';
import { isIphoneX } from '../utils/iphone-x';
import { makePayerData, getDescription, getImageDataURI } from '../utils/lnurl';
import { goBack, navigate } from '../router/navigation-service';
import { backHandler } from '../utils/backHandler';

// Types
import { PaymentType } from '../types/wallet/invoice';
import { ComplianceConfigType } from '../types/wallet/status-config';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    flexDirection: 'column',
  },
  content: {
    paddingTop: 10,
    justifyContent: 'flex-start',
  },
  details: {
    width: '100%',
    paddingTop: 20,
    paddingBottom: 20,
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  actions: {
    alignItems: 'center',
    paddingHorizontal: 15,
    flexDirection: 'column',
    justifyContent: 'flex-end',
    paddingBottom: isIphoneX() ? 35 : 15,
  },
  imageBadgeHeader: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: vars.borderWidth,
    borderRadius: vars.borderRadius,
  },
  imageBadgeWrapper: {
    width: '100%',
    paddingTop: 15,
    paddingBottom: 25,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  imageBadgeText: {
    paddingTop: 10,
    marginBottom: -10,
    fontSize: typo.size.mini,
    textTransform: 'uppercase',
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
  contentText: {
    paddingTop: 5,
    maxWidth: '75%',
    textAlign: 'center',
    fontFamily: typo.main.medium,
    letterSpacing: typo.letterSpacing.looser,
  },
  commentWrapper: {
    width: '100%',
  },
  commentInput: {
    width: '100%',
    fontSize: 14,
    minHeight: 110,
    maxHeight: 110,
    lineHeight: 22,
    textAlign: 'left',
    fontWeight: '700',
    borderBottomWidth: 1,
    textAlignVertical: 'top',
    paddingTop: 2 * spacing.base,
    fontFamily: typo.main.regular,
    paddingHorizontal: 3 * spacing.base,
  },
  commentActionsWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2 * spacing.base,
    paddingHorizontal: 2 * spacing.base,
  },
  commentActionsSubmitWrapper: {
    height: 40,
    borderWidth: 1,
    paddingLeft: 17,
    borderRadius: 10,
    paddingRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentActionsTextSubmit: {
    fontSize: 14,
    paddingLeft: 5,
    paddingRight: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  commentActionsText: {
    fontSize: 14,
    paddingLeft: 5,
    paddingRight: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  commentDetailsText: {
    textAlign: 'left',
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '700',
    paddingTop: spacing.base,
    fontFamily: typo.main.regular,
    paddingHorizontal: 3 * spacing.base,
  },
  commentLength: {
    position: 'absolute',
    right: 20,
    bottom: 10,
    fontSize: 12,
    letterSpacing: 0.75,
  },
  commentLengthWrapper: {
    position: 'relative',
  },
});

type Props = {
  route: Record<string, any>;
  theme: Record<string, any>;
  entity: string;
  currencyCode: string;
  wallet: Record<string, any>;
  account: Record<string, any>;
  invoice: Record<string, any>;
  keyboard: Record<string, any>;
  navigation: Record<string, any>;
  payInvoice: (...args: Array<any>) => any;
  resetKeyboardForm: (...args: Array<any>) => any;
  handleLoadCustomAmountPicker: (...args: Array<any>) => any;
  complianceConfig: ComplianceConfigType;
};

type State = {
  chosenAmount: string;
  chosenComment: string;
  valueInFiat: string;
  maxCommentChars: number;
  hasChosenAmount: boolean;
  hasChosenComment: boolean;
  isCommentAllowed: boolean;
  hasSameMinMaxAmounts: boolean;
  totalCommentCharAllowed: number;
};

export class LNURLPayScreen extends PureComponent<Props, State> {
  constructor(props: Props) {
    super(props);
    const {
      route: { params },
    } = props;
    const bnMinAmount = new BigNumber(params.data.minSendable);
    const bnMaxAmount = new BigNumber(params.data.maxSendable);
    const maxCommentChars = params.data.commentAllowed || 0;
    const isCommentAllowed = maxCommentChars > 0;
    const totalCommentCharAllowed = params.data.commentAllowed;
    const hasSameMinMaxAmounts = bnMinAmount.isEqualTo(bnMaxAmount);
    this.state = {
      maxCommentChars,
      isCommentAllowed,
      chosenComment: '',
      hasSameMinMaxAmounts,
      totalCommentCharAllowed,
      hasChosenComment: false,
      hasChosenAmount: hasSameMinMaxAmounts,
      chosenAmount: hasSameMinMaxAmounts ? bnMaxAmount.toString() : '',
      valueInFiat: '',
    };
  }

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

  // eslint-disable-next-line camelcase
  async UNSAFE_componentWillUpdate(nextProps: Props) {
    const {
      complianceConfig,
      keyboard: { isFormSubmitted },
    } = this.props;

    if (!complianceConfig[RESTRICTED_FEATURES.LNURL_PAY]) {
      navigate(WALLET_ROUTE);
    }

    if (!isFormSubmitted && nextProps.keyboard.isFormSubmitted !== isFormSubmitted) {
      // Turn into msats
      const amount = `${nextProps.keyboard.amount}000`;
      const bnAmount = new BigNumber(amount);
      const bnAmountStr = bnAmount.toString();
      this.setChosenAmount(bnAmountStr);
    }

    if (this.state.chosenAmount) {
      const valueInFiat = await mSatsToCurrency(Number(this.state.chosenAmount));
      this.setState({
        valueInFiat,
      });
    }
  }

  setChosenAmount: (...args: Array<any>) => any = async (val: string) => {
    // if there are comments allowed
    // send it to the next stage first
    const { isCommentAllowed } = this.state;

    // No comments are allowed for this LNURL Pay,
    // so let's just continue as it should
    if (!isCommentAllowed) {
      const bnVal = new BigNumber(val);
      const bnValStr = bnVal.toString();
      return this.setState(() => ({
        chosenAmount: bnValStr,
        hasChosenAmount: true,
      }));
    }

    // If comments are allowed, send it to the next stage
    const bnVal = new BigNumber(val);
    const bnValStr = bnVal.toString();
    return this.setState(() => ({
      chosenAmount: bnValStr,
      hasChosenAmount: true,
    }));
  };
  resetChosenAmount: (...args: Array<any>) => any = () =>
    this.setState(() => ({
      chosenAmount: '',
      hasChosenAmount: false,
    }));
  resetChosenComment: (...args: Array<any>) => any = () =>
    this.setState(() => ({
      chosenComment: '',
      hasChosenComment: false,
    }));
  close: (...args: Array<any>) => any = goBack;
  handleMakePaymentClick: (...args: Array<any>) => any = () => {
    const { chosenAmount, isCommentAllowed, hasChosenComment, chosenComment } = this.state;
    const {
      payInvoice,
      route: { params },
    } = this.props;
    const payload: Record<string, any> = {
      isLNURLPay: true,
      amount: chosenAmount,
      LNURLData: params.data,
      description: 'ZBD Payment',
      type: PaymentType.Lnurl,
    };

    if (isCommentAllowed && hasChosenComment) {
      payload.comment = chosenComment;
    }

    // Pay with params
    payInvoice(payload);
  };
  renderActions: (...args: Array<any>) => any = () => {
    const { hasChosenAmount, hasSameMinMaxAmounts, hasChosenComment, isCommentAllowed } = this.state;
    const {
      invoice: { isPaying },
      resetKeyboardForm,
    } = this.props;

    let cancelAction = () => this.close();

    if (hasSameMinMaxAmounts && isCommentAllowed) {
      if (hasChosenComment) {
        cancelAction = () => this.resetChosenComment();
      } else {
        cancelAction = () => this.close();
      }
    } else if (!hasSameMinMaxAmounts && hasChosenAmount) {
      cancelAction = () => {
        resetKeyboardForm();
        this.resetChosenAmount();
        this.resetChosenComment();
      };
    }

    return (
      <View style={styles.actions}>
        <Button isFluid label="Cancel" onPress={cancelAction} type={SECONDARY_BUTTON} />
        {((hasChosenAmount && isCommentAllowed && hasChosenComment) || !isCommentAllowed) && (
          <Button
            isFluid
            icon={ICONS.CHECK}
            isLoading={isPaying}
            label="Confirm & Pay"
            type={PRIMARY_BUTTON}
            onPress={this.handleMakePaymentClick}
          />
        )}
      </View>
    );
  };
  handleCustomAmount: (...args: Array<any>) => any = () => {
    const {
      handleLoadCustomAmountPicker,
      route: { params },
    } = this.props;
    handleLoadCustomAmountPicker(params);
  };
  renderNavBar: (...args: Array<any>) => any = () => (
    <NavBarContainer title="Payment" leftIconName={ICONS.ARROW_LEFT} leftIconOnPress={this.close} />
  );
  renderBadge: (...args: Array<any>) => any = (domain: string, image: string | null | undefined) => {
    const { hasChosenAmount, hasSameMinMaxAmounts, chosenAmount, isCommentAllowed, hasChosenComment } = this.state;
    const { theme } = this.props;
    // Todo - Refactor nested ternary's in this file

    /* eslint-disable no-nested-ternary */
    const badgeLabel = isCommentAllowed
      ? hasChosenAmount
        ? hasChosenComment
          ? domain
          : hasSameMinMaxAmounts
          ? `${formatMsatToSat(chosenAmount)} SATS PAYMENT`
          : 'Add Optional Message'
        : 'Choose Desired Amount'
      : domain;

    // If there is no base64 image passed from the LNURLPay
    // default to the color/icon for Payments
    if (!image) {
      return <BadgeHeader label={badgeLabel} icon={ICONS.ARROW_DOWN} color={theme.colors.chargeTransaction} />;
    }

    return (
      <View style={styles.imageBadgeWrapper}>
        <Image
          style={[
            styles.imageBadgeHeader,
            {
              borderColor: theme.colors.badgeHeaderBorder,
              backgroundColor: colors.white,
            },
          ]}
          source={{
            uri: image,
          }}
        />
        <Text
          style={[
            styles.imageBadgeText,
            {
              color: theme.colors.badgeHeaderDescription,
            },
          ]}
        >
          {badgeLabel}
        </Text>
      </View>
    );
  };
  handleCommentChange: (...args: Array<any>) => any = (val: string) => {
    const { totalCommentCharAllowed } = this.state;
    this.setState((prevState) => {
      if (val.length > totalCommentCharAllowed) {
        return {
          chosenComment: prevState.chosenComment,
        };
      }

      return {
        chosenComment: val,
      };
    });
  };
  resetComment: (...args: Array<any>) => any = () =>
    this.setState(() => ({
      chosenComment: '',
    }));
  handleSetCommentDone: (...args: Array<any>) => any = () => {
    this.setState(() => ({
      hasChosenComment: true,
    }));
  };

  render(): any {
    const {
      chosenAmount,
      chosenComment,
      totalCommentCharAllowed,
      isCommentAllowed,
      hasChosenAmount,
      hasChosenComment,
    } = this.state;
    const {
      theme,
      route: {
        params: {
          data: { callback, minSendable, maxSendable, decodedMetadata },
        },
      },
    } = this.props;
    const image = getImageDataURI(decodedMetadata);
    const description = getDescription(decodedMetadata);
    const domain = psl.get(parseURL(callback).host);

    const renderDetailTextContent = () => (
      <View style={styles.details}>
        <Text
          style={[
            styles.contentText,
            {
              color: theme.colors.lnurlPayText,
            },
          ]}
        >
          {description}
        </Text>
      </View>
    );

    const renderPicker = () => (
      <>
        {renderDetailTextContent()}
        <AmountPickerGroup
          minAmount={minSendable}
          maxAmount={maxSendable}
          setChosenAmount={this.setChosenAmount}
          handleCustomAmount={this.handleCustomAmount}
        />
      </>
    );

    const renderDetails = () => {
      const {
        route: {
          params: {
            data: { payerData: payerDataSpec },
          },
        },
        account: {
          data: { username },
        },
      } = this.props;
      const { valueInFiat } = this.state;
      const payerData = payerDataSpec ? makePayerData(payerDataSpec, username) : null;
      return (
        <>
          <MainDetail label={'SATS'} value={formatMsatToSat(chosenAmount)} secondaryLabel={valueInFiat} />
          {renderDetailTextContent()}
          {hasChosenComment && chosenComment !== '' && (
            <View>
              <SectionTitle label={'Attached Message'} />
              <Text
                style={[
                  styles.commentDetailsText,
                  {
                    color: theme.colors.lnurlPayText,
                  },
                ]}
              >
                {chosenComment.trim()}
              </Text>
            </View>
          )}
          {payerData && (
            <View>
              <SectionTitle label={'Attached Payer Data'} />
              <Text
                style={[
                  styles.commentDetailsText,
                  {
                    color: theme.colors.lnurlPayText,
                  },
                ]}
              >
                {payerData.identifier || payerData.name}
              </Text>
            </View>
          )}
          <View />
        </>
      );
    };

    const renderComment = () => (
      <>
        {renderDetailTextContent()}
        <View style={styles.commentWrapper}>
          <View style={styles.commentLengthWrapper}>
            <SectionTitle label={'Attach a message'} />
            <Text
              style={[
                styles.commentLength,
                {
                  color: theme.colors.lnurlPayCommentCounterText,
                },
              ]}
            >
              {chosenComment.length}/{totalCommentCharAllowed}
            </Text>
          </View>
          <TextInput
            multiline
            value={chosenComment}
            autoCorrect={false}
            style={[
              styles.commentInput,
              {
                color: theme.colors.textInputText,
                borderBottomColor: theme.colors.textInputBorder,
                backgroundColor: theme.colors.textInputBackground,
              },
            ]}
            returnKeyLabel="Done"
            returnKeyType="done"
            placeholder={'Your message goes here'}
            keyboardType={'default'}
            placeholderTextColor={theme.colors.textInputPlaceholder}
            onChangeText={this.handleCommentChange}
            maxLength={parseInt(String(this.state.maxCommentChars || 100))}
          />
        </View>
        <View style={styles.commentActionsWrapper}>
          <AnimatedTouchable onPress={this.resetComment}>
            <Text
              style={[
                styles.commentActionsText,
                {
                  color: theme.colors.lnurlPayCommentResetText,
                },
              ]}
            >
              Clear
            </Text>
          </AnimatedTouchable>
          <AnimatedTouchable
            style={[
              styles.commentActionsSubmitWrapper,
              {
                borderColor: theme.colors.lnurlPayCommentDoneButtonBorder,
                backgroundColor: theme.colors.lnurlPayCommentDoneButtonBackground,
              },
            ]}
            onPress={this.handleSetCommentDone}
          >
            <Text
              style={[
                styles.commentActionsTextSubmit,
                {
                  color: theme.colors.lnurlPayCommentDoneButtonText,
                },
              ]}
            >
              Done
            </Text>
          </AnimatedTouchable>
        </View>
      </>
    );

    return (
      <ScreenWrapperContainer
        style={[
          styles.wrapper,
          {
            backgroundColor: theme.colors.lnurlPayBackground,
          },
        ]}
      >
        {this.renderNavBar()}
        <KeyboardScrollView
          contentContainerStyle={[
            styles.content,
            {
              backgroundColor: theme.colors.lnurlPayBackground,
            },
          ]}
        >
          <TopPadding />
          {this.renderBadge(domain, image)}
          <>
            {isCommentAllowed ? (
              <>{hasChosenAmount ? (hasChosenComment ? renderDetails() : renderComment()) : renderPicker()}</>
            ) : (
              <>{hasChosenAmount ? renderDetails() : renderPicker()}</>
            )}
          </>
          {this.renderActions()}
        </KeyboardScrollView>
      </ScreenWrapperContainer>
    );
  }
}
