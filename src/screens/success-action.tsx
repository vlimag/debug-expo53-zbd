/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { PureComponent } from 'react';
import LottieView from 'lottie-react-native';
import { CommonActions } from '@react-navigation/native';
import styled from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';
import { Text, View, Share, StatusBar, StyleSheet, TouchableOpacity, Linking } from 'react-native';

// Components
import { BottomActions } from '../components/bottom-actions';

// Utils
import { toastSuccess, toastError } from '../utils/toast';
import { saveToClipboard } from '../utils/clipboard';
import { formatMsatToSat } from '../utils/amounts';
import { decipherAES, successActionUrlClick } from '../utils/lnurl';
import { navigator } from '../router/navigation-service';
import { vibrate } from '../utils/vibrate';
import { backHandler } from '../utils/backHandler';

// Constants
import { STATUS_BAR_DARK_CONTENT } from '../constants/status-bar';
import { SIMPLE_BUTTON, OVERLAY_BUTTON } from '../constants/buttons';
import { HOME_ROUTE } from '../constants/routes';
import { ICONS } from '../constants/icons';
import { typo, spacing } from '../theme';
import {
  SUCCESS_TYPE_TWO_AUTH,
  SUCCESS_TYPE_LNURL_PAY,
  SUCCESS_ACTION_MESSAGE,
  SUCCESS_TYPE_QR_AUTH_LOGIN,
  SUCCESS_TYPE_QR_OAUTH2_LOGIN,
  SUCCESS_TYPE_REDEEM_VOUCHER,
  SUCCESS_TYPE_CREATE_VOUCHER,
  SUCCESS_TYPE_BOLT11_PAYMENT,
  SUCCESS_TYPE_LNURL_WITHDRAW,
  SUCCESS_TYPE_TOP_UP_BITSTAMP,
  SUCCESS_TYPE_RECEIVED_PAYMENT,
  SUCCESS_TYPE_PEER_PAYMENT_SEND,
  SUCCESS_TYPE_PEER_PAYMENT_REQUEST,
  SUCCESS_TYPE_BOTS_BTN_AUTH_LOGIN,
  REPLACED_BOT_STRING,
} from '../constants/success-action';
import { DISCORD, TELEGRAM } from '../constants/transactions';
import images from '../theme/images';
import { LIGHT_THEME } from '../constants/themes';
import { PAYMENT_SUCCESS_CLOSE_BTN, SUCCESS_ACTION_SCREEN_WRAPPER_ID } from '../constants/tests';

// Assets
import checkmarkAnimation from '../assets/animations/lottie/checkmark.json';

// Types
import { SuccessActionScreenProps } from '../types/screens/success-actions';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  innerWrapper: {
    flex: 1,
    zIndex: 10,
    paddingBottom: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createVoucherInnerWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    paddingTop: 15,
    lineHeight: 26,
    textAlign: 'center',
    paddingHorizontal: 40,
    fontSize: typo.size.medium,
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.looser,
  },
  voucherWrapper: {
    width: '100%',
    borderTopWidth: 1,
    alignItems: 'center',
    borderBottomWidth: 1,
    paddingTop: 3 * spacing.base,
    paddingBottom: 3 * spacing.base,
    marginVertical: 4 * spacing.base,
  },
  backupCodeWrapper: {
    width: '100%',
    borderTopWidth: 1,
    alignItems: 'center',
    borderBottomWidth: 1,
    paddingTop: 2 * spacing.base,
    paddingBottom: 2 * spacing.base,
    marginVertical: 1.5 * spacing.base,
  },
  successCreatedVoucher: {
    marginBottom: 0,
  },
  voucherTouchable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  voucherText: {
    fontSize: 40,
    letterSpacing: 0,
    fontFamily: typo.main.semiBold,
  },
  voucherLabel: {
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  backupCodeLabel: {
    fontSize: 12,
    paddingTop: 8,
    paddingLeft: 20,
    paddingRight: 20,
  },
  backupCodeTextWrapper: {
    display: 'flex',
    flexWrap: 'wrap',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '68%',
    paddingTop: 12,
  },
  backupCodeText: {
    paddingLeft: 4,
    paddingRight: 4,
  },
  buttonWrapper: {
    left: 0,
    right: 0,
    bottom: 0,
    position: 'absolute',
    paddingTop: 4 * spacing.base,
  },
  copyVoucherWrapper: {
    paddingBottom: 20,
  },
  checkmarkWrapper: {
    width: 370,
    height: 160,
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkBackgroundWrapper: {
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    position: 'absolute',
    justifyContent: 'center',
  },
  checkmarkBackground: {
    width: 130,
    height: 130,
    borderRadius: 500,
    backgroundColor: '#fff',
  },
  checkmarkAnimation: {
    width: '55%',
    height: '100%',
  },
});
const TopGraphic = styled(FastImage)`
  position: absolute;
  z-index: 0;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
`;

const CheckImg = styled(FastImage)`
  width: 90px;
  height: 90px;
  margin-bottom: ${spacing.base * 3}px;
`;

const animColorFilters = [
  {
    keypath: 'ball',
    color: '#ffffff',
  },
  {
    keypath: 'ball 2',
    color: '#15ae44',
  },
  {
    keypath: 'circles',
    color: '#ffffff',
  },
  {
    keypath: 'circles 2',
    color: '#15ae44',
  },
  {
    keypath: 'circles 3',
    color: '#15ae44',
  },
  {
    keypath: 'Shape Layer 5',
    color: '#ffffff',
  },
  {
    keypath: 'Shape Layer 6',
    color: '#15ae44',
  },
  {
    keypath: 'Shape Layer 7',
    color: '#15ae44',
  },
];

export class SuccessActionScreen extends PureComponent<SuccessActionScreenProps> {
  static navigationOptions: Record<string, any> = {
    gesturesEnabled: false,
  };

  async componentDidMount() {
    const {
      fetchWallet,
      resetKeyboardData,
      resetKeyboardForm,
      account: { data },
    } = this.props;
    // Android back button handler
    backHandler.addEventListener('hardwareBackPress', this.goToWallet);
    // Fetch wallet
    fetchWallet(data.userWalletId);
    // Vibrate the device for attention
    vibrate(200);
    setTimeout(() => {
      vibrate(200);
    }, 100);
    resetKeyboardData();
    resetKeyboardForm();
  }

  componentWillUnmount() {
    // Remove Android back handler
    backHandler.removeEventListener('hardwareBackPress', this.goToWallet);
  }

  goToWallet: (...args: Array<any>) => any = () => {
    const {
      navigation: { dispatch },
      route: { params },
      setHasRenderedScreen,
    } = this.props;
    const { returnLink } = params || {};
    const resetStack = navigator.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: HOME_ROUTE,
          },
        ],
      })
    );

    dispatch(resetStack);
    setHasRenderedScreen();
    if (returnLink) Linking.openURL(returnLink);
  };
  copyVoucherToClipboard: (...args: Array<any>) => any = async () => {
    const {
      route: { params },
    } = this.props;
    const { voucher } = params;
    await saveToClipboard(voucher.code);
    toastSuccess('Copied to clipboard.');
  };
  copyBackupCodeToClipboard: (...args: Array<any>) => any = async () => {
    const {
      route: { params },
    } = this.props;
    const { backupCodes } = params;
    await saveToClipboard(backupCodes.join(' '));
    toastSuccess('Copied to clipboard.');
  };
  handleVoucherShare: (...args: Array<any>) => any = async () => {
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
  renderSetting2faSuccess: (...args: Array<any>) => any = (backupCodes: Array<string>) => {
    const { theme } = this.props;
    return (
      <View
        style={[
          styles.wrapper,
          {
            backgroundColor: theme.colors.successActionPrimary,
          },
        ]}
      >
        <StatusBar barStyle={STATUS_BAR_DARK_CONTENT} backgroundColor={theme.colors.successActionPrimary} />
        <View />
        <View style={styles.createVoucherInnerWrapper}>
          <View style={styles.checkmarkWrapper}>
            <View style={styles.checkmarkBackgroundWrapper}>
              <View style={styles.checkmarkBackground} />
            </View>
            <LottieView
              autoPlay
              speed={1.3}
              loop={false}
              source={checkmarkAnimation}
              colorFilters={animColorFilters}
              style={styles.checkmarkAnimation}
            />
          </View>
          <Text
            style={[
              styles.title,
              {
                color: theme.colors.successActionText,
              },
            ]}
          >
            Successfully Enabled 2FA
          </Text>
          <Text
            style={[
              styles.backupCodeLabel,
              {
                color: theme.colors.successActionText,
              },
            ]}
          >
            Here are your backup codes, you can enter one of these codes to restore your account if you've lost access
            to your authenticator. Write these down and store it securely as these codes can grant access to your
            account. YOU WILL ONLY SEE THESE CODES ONCE.
          </Text>
          <View
            style={[
              styles.backupCodeWrapper,
              styles.successCreatedVoucher,
              {
                borderTopColor: theme.colors.successActionInnerBorder,
                borderBottomColor: theme.colors.successActionInnerBorder,
                backgroundColor: theme.colors.successActionInnerBackground,
              },
            ]}
          >
            <TouchableOpacity
              activeOpacity={1}
              onPress={this.copyBackupCodeToClipboard}
              style={styles.voucherTouchable}
            >
              <Text
                style={[
                  styles.voucherLabel,
                  {
                    color: theme.colors.successActionInnerDescription,
                  },
                ]}
              >
                Backup Codes
              </Text>
              <View style={styles.backupCodeTextWrapper}>
                {backupCodes.map((code) => (
                  <Text
                    key={code}
                    style={[
                      styles.backupCodeText,
                      {
                        color: theme.colors.successActionInnerText,
                      },
                    ]}
                  >
                    {code}
                  </Text>
                ))}
              </View>
            </TouchableOpacity>
          </View>
          <View style={styles.copyVoucherWrapper}>
            <BottomActions
              isFixed
              isVertical={false}
              buttonOneLabel="Copy"
              buttonOneType={SIMPLE_BUTTON}
              buttonOneIcon={ICONS.CLIPBOARD}
              buttonOneOnPress={this.copyBackupCodeToClipboard}
            />
          </View>
        </View>
        <View>
          <BottomActions
            isFixed
            isVertical={false}
            hasTwoButtons={false}
            buttonOneLabel="Close"
            buttonOneType={SIMPLE_BUTTON}
            buttonOneOnPress={this.goToWallet}
          />
        </View>
      </View>
    );
  };
  renderCreateVoucherSuccess: (...args: Array<any>) => any = (voucher: Record<string, any>) => {
    const { theme } = this.props;
    return (
      <View
        style={[
          styles.wrapper,
          {
            backgroundColor: theme.colors.successActionPrimary,
          },
        ]}
      >
        <StatusBar barStyle={STATUS_BAR_DARK_CONTENT} backgroundColor={theme.colors.successActionPrimary} />
        <View />
        <View style={styles.createVoucherInnerWrapper}>
          <View style={styles.checkmarkWrapper}>
            <View style={styles.checkmarkBackgroundWrapper}>
              <View style={styles.checkmarkBackground} />
            </View>
            <LottieView
              autoPlay
              speed={1.3}
              loop={false}
              source={checkmarkAnimation}
              colorFilters={animColorFilters}
              style={styles.checkmarkAnimation}
            />
          </View>
          <Text
            style={[
              styles.title,
              {
                color: theme.colors.successActionText,
              },
            ]}
          >
            Voucher Created!
          </Text>
          <View
            style={[
              styles.voucherWrapper,
              styles.successCreatedVoucher,
              {
                borderTopColor: theme.colors.successActionInnerBorder,
                borderBottomColor: theme.colors.successActionInnerBorder,
                backgroundColor: theme.colors.successActionInnerBackground,
              },
            ]}
          >
            <TouchableOpacity activeOpacity={1} onPress={this.copyVoucherToClipboard} style={styles.voucherTouchable}>
              <Text
                style={[
                  styles.voucherLabel,
                  {
                    color: theme.colors.successActionInnerDescription,
                  },
                ]}
              >
                Voucher Code
              </Text>
              <Text
                style={[
                  styles.voucherText,
                  {
                    color: theme.colors.successActionInnerText,
                  },
                ]}
              >
                {voucher.code}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.copyVoucherWrapper}>
            <BottomActions
              isFixed
              hasTwoButtons
              isVertical={false}
              buttonTwoLabel="Share"
              buttonOneLabel="Copy"
              buttonOneType={SIMPLE_BUTTON}
              buttonTwoOnPress={this.handleVoucherShare}
              buttonTwoIcon={ICONS.SHARE_2}
              buttonOneIcon={ICONS.CLIPBOARD}
              buttonTwoType={SIMPLE_BUTTON}
              buttonOneOnPress={this.copyVoucherToClipboard}
            />
          </View>
        </View>
        <View>
          <BottomActions
            isFixed
            isVertical={false}
            hasTwoButtons={false}
            buttonOneLabel="Close"
            buttonOneType={SIMPLE_BUTTON}
            buttonOneOnPress={this.goToWallet}
          />
        </View>
      </View>
    );
  };
  renderLNURLSuccessAction: (...args: Array<any>) => any = (type: string) => {
    const {
      theme,
      route: { params },
    } = this.props;
    let { message } = SUCCESS_ACTION_MESSAGE[type];

    if (type === SUCCESS_TYPE_BOTS_BTN_AUTH_LOGIN) {
      const setLabel = (bot: string) => {
        if (bot === DISCORD) return 'Discord';
        if (bot === TELEGRAM) return 'Telegram';
        return 'the pairing app';
      };

      message = message.replace(REPLACED_BOT_STRING, setLabel(params.bot));
    }

    const {
      wrapperStyles = {},
      titleStyles = {},
      BottomComponent,
      customTitle,
      buttonStyles = {},
      buttonType,
      renderTopGraphic,
      staticCheckImage,
    } = params || {};
    let bottomActions = (
      <BottomActions
        isFixed
        isVertical={false}
        hasTwoButtons={false}
        buttonOneLabel="Close"
        buttonOneType={buttonType || SIMPLE_BUTTON}
        buttonOneOnPress={this.goToWallet}
        buttonOneTestID={PAYMENT_SUCCESS_CLOSE_BTN}
        buttonOneAccessibilityLabel={PAYMENT_SUCCESS_CLOSE_BTN}
      />
    );

    if (params && params.successAction && params.successAction.tag) {
      switch (params.successAction.tag) {
        case 'message':
          message = params.successAction.message.slice(0, 250);
          break;

        case 'url':
          message = params.successAction.description || message;
          bottomActions = (
            <BottomActions
              isFixed
              isVertical={true}
              hasTwoButtons={true}
              buttonOneLabel="Close"
              buttonOneType={SIMPLE_BUTTON}
              buttonOneOnPress={this.goToWallet}
              buttonTwoLabel="Open Receipt URL"
              buttonTwoType={OVERLAY_BUTTON}
              buttonTwoOnPress={() => successActionUrlClick(params.successAction.url)}
            />
          );
          break;

        case 'aes':
          message = params.successAction.description || message;
          // eslint-disable-next-line no-case-declarations
          const plaintext = decipherAES(params.successAction.ciphertext, params.successAction.iv, params.preimage);
          bottomActions = (
            <BottomActions
              isFixed
              isVertical={true}
              hasTwoButtons={true}
              buttonOneLabel="Close"
              buttonOneType={SIMPLE_BUTTON}
              buttonOneOnPress={this.goToWallet}
              buttonTwoLabel={plaintext}
              buttonTwoType={OVERLAY_BUTTON}
              buttonTwoOnPress={() => successActionUrlClick(plaintext)}
            />
          );
          break;

        default:
          break;
      }
    }

    return (
      <View
        testID={SUCCESS_ACTION_SCREEN_WRAPPER_ID}
        style={[
          styles.wrapper,
          {
            backgroundColor: theme.colors.successActionPrimary,
            ...wrapperStyles,
          },
        ]}
      >
        <StatusBar barStyle={STATUS_BAR_DARK_CONTENT} backgroundColor={theme.colors.successActionPrimary} />
        <View style={styles.innerWrapper}>
          {staticCheckImage ? (
            <CheckImg source={images.successCheck} />
          ) : (
            <View style={styles.checkmarkWrapper}>
              <View style={styles.checkmarkBackgroundWrapper}>
                <View style={styles.checkmarkBackground} />
              </View>
              <LottieView
                autoPlay
                speed={1.3}
                loop={false}
                source={checkmarkAnimation}
                colorFilters={animColorFilters}
                style={styles.checkmarkAnimation}
              />
            </View>
          )}
          <Text
            style={[
              styles.title,
              {
                color: theme.colors.successActionText,
              },
              titleStyles,
            ]}
          >
            {customTitle || message}
          </Text>
          {!!BottomComponent && <BottomComponent />}
          <View style={[styles.buttonWrapper, buttonStyles]}>{bottomActions}</View>
        </View>
        {renderTopGraphic && (
          <TopGraphic source={theme.type === LIGHT_THEME ? images.myZBDAvatarBGLight : images.myZBDAvatarBGDark} />
        )}
      </View>
    );
  };

  render(): any {
    const {
      type,
      route: { params },
    } = this.props;

    switch (type) {
      case SUCCESS_TYPE_BOTS_BTN_AUTH_LOGIN:
      case SUCCESS_TYPE_PEER_PAYMENT_REQUEST:
      case SUCCESS_TYPE_PEER_PAYMENT_SEND:
      case SUCCESS_TYPE_RECEIVED_PAYMENT:
      case SUCCESS_TYPE_TOP_UP_BITSTAMP:
      case SUCCESS_TYPE_QR_AUTH_LOGIN:
      case SUCCESS_TYPE_QR_OAUTH2_LOGIN:
      case SUCCESS_TYPE_LNURL_WITHDRAW:
      case SUCCESS_TYPE_REDEEM_VOUCHER:
      case SUCCESS_TYPE_BOLT11_PAYMENT:
      case SUCCESS_TYPE_LNURL_PAY:
        return this.renderLNURLSuccessAction(type);

      case SUCCESS_TYPE_TWO_AUTH:
        return this.renderSetting2faSuccess(params.backupCodes);

      case SUCCESS_TYPE_CREATE_VOUCHER: {
        return this.renderCreateVoucherSuccess(params.voucher);
      }

      default:
        return null;
    }
  }
}
