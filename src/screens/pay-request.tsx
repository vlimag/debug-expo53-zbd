import React, { useEffect, useState, useCallback, useMemo } from 'react';
import BigNumber from 'bignumber.js';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';

import { Icon } from '../components/icon';
import { MainDetail } from '../components/main-detail';
import { NavBarContainer } from '../containers/nav-bar';
import { SectionTitle } from '../components/section-title';
import { TopPadding } from '../components/atoms/top-padding';
import { BottomActions } from '../components/bottom-actions';
import { AnimatedTouchable } from '../components/animated-touchable';
import { KeyboardScrollView } from '../components/keyboard-scroll-view';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Constants
import { vars, typo, spacing } from '../theme';
import { PEER_PAYMENT_TYPES } from '../constants/peer-payment';
import { TOUCH_ID_ERR_MSG } from '../constants/biometric';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { ICONS } from '../constants/icons';
import { FIAT_UNIT } from '../constants/units';
import { PAY_TITLE, REQUEST_TITLE } from '../constants/payments';
import { PAY_BTN, PAY_REQUEST_SCREEN_WRAPPER_ID, SELECT_RECIPIENTS_BTN } from '../constants/tests';
import { PEER_PAYMENT_ROUTE, SENDING_REPORT_ROUTE, PEER_PAYMENT_SEND_SUCCESS_ROUTE } from '../constants/routes';

// Utils
import { alert } from '../utils/alert';
import { zebe } from '../utils/zebe';
import { toastError } from '../utils/toast';
import { backHandler } from '../utils/backHandler';
import { goBack } from '../router/navigation-service';
import { authorizeAction } from '../utils/biometric';
import { formatMsatToSat, formatFiatValueToCurrency } from '../utils/amounts';

// Services
import { doLnurlPay } from '../services/lnurl';
import { mSatsToRawCurrency } from '../services/currency';

// Types
import { AlertPropsType } from '../types/utils/alert';
import { PaymentType } from '../types/wallet/invoice';
import { isProwlerUser } from '../utils/e2e-tests';

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    flexDirection: 'column',
  },
  content: {
    alignItems: 'center',
  },
  details: {
    width: '100%',
    paddingBottom: 50,
  },
  inputWrapper: {
    position: 'relative',
    borderBottomWidth: vars.borderWidth,
  },
  input: {
    fontSize: typo.size.regular,
    fontFamily: typo.main.semiBold,
    paddingVertical: 2 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
  },
  top: {
    width: '100%',
  },
  bottom: {
    width: '100%',
  },
  helperIcon: {
    position: 'absolute',
    right: 20,
    top: 12,
  },
  sectionWrapper: {
    position: 'relative',
  },
  tagWrapper: {
    marginTop: 5,
    paddingTop: 6,
    marginRight: 5,
    borderRadius: 4,
    paddingLeft: 12,
    paddingRight: 12,
    paddingBottom: 6,
    justifyContent: 'center',
  },
  tagText: {
    fontWeight: '700',
    fontSize: typo.size.small,
    letterSpacing: typo.letterSpacing.looser,
  },
  tagsWrapper: {
    flexWrap: 'wrap',
    flexDirection: 'row',
  },
  toInputWrapper: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
    borderBottomWidth: vars.borderWidth,
  },
  anyoneWrapper: {
    paddingTop: 10,
    paddingBottom: 5,
    paddingLeft: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  anyoneText: {
    fontWeight: '700',
    fontSize: typo.size.regular,
    lineHeight: typo.size.regular,
    letterSpacing: typo.letterSpacing.looser,
  },
  gifText: {
    fontSize: typo.size.medium3,
    fontFamily: typo.main.black,
    lineHeight: typo.size.largeResponsive,
    letterSpacing: typo.letterSpacing.loose,
  },
  gifTextWrapper: {
    position: 'absolute',
    right: 3 * spacing.base,
    bottom: 2 * spacing.base,
  },
  gifImage: {
    borderRadius: vars.borderRadius,
    width: '100%',
    height: '100%',
    borderWidth: 3,
    marginBottom: 5,
  },
  gifImageWrapper: {
    height: 265,
    flexWrap: 'wrap',
    paddingVertical: 2 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
    borderBottomWidth: vars.borderWidth,
  },
  gifTitleWrapper: {
    position: 'relative',
  },
  removeGif: {
    position: 'absolute',
    right: 3 * spacing.base,
    top: 1.25 * spacing.base,
  },
  supportedAccountsWrapper: {
    width: '100%',
    flexDirection: 'row',
    paddingLeft: spacing.base * 2,
    paddingBottom: spacing.base * 2,
  },
});

type Props = {
  currencyCode: string;
  gifs: Record<string, any>;
  route: Record<string, any>;
  theme: Record<string, any>;
  wallet: Record<string, any>;
  account: Record<string, any>;
  navigation: Record<string, any>;
  peerPayment: Record<string, any>;
  createInvoice: (...args: Array<any>) => any;
  lightningAddress: Record<string, any>;
  clearSelectedGif: (...args: Array<any>) => any;
  createPeerPayments: (...args: Array<any>) => any;
  clearSearchResultsGif: (...args: Array<any>) => any;
  clearPeerPaymentSearch: (...args: Array<any>) => any;
  setPeerPaymentDescription: (...args: Array<any>) => any;
  clearSelectedLightningAddress: (...args: Array<any>) => any;
  clearSearchedLightningAddress: (...args: Array<any>) => any;
  goToPeerPaymentSendSuccessRoute: (...args: Array<any>) => any;
};

export const PayRequestScreen: React.FC<Props> = ({
  gifs,
  route,
  theme,
  wallet,
  account,
  navigation,
  peerPayment,
  currencyCode,
  createInvoice,
  lightningAddress,
  clearSelectedGif,
  createPeerPayments,
  clearSearchResultsGif,
  clearPeerPaymentSearch,
  setPeerPaymentDescription,
  clearSelectedLightningAddress,
  clearSearchedLightningAddress,
  goToPeerPaymentSendSuccessRoute,
}) => {
  const [isPayButtonLoading, setIsPayButtonLoading] = useState(false);
  const [displayLabel, setDisplayLabel] = useState('');
  const [displayAmount, setDisplayAmount] = useState('');
  const [rawMsatsAmount, setRawMsatsAmount] = useState(0);

  const { title } = peerPayment;

  const clearGifSelection = useCallback(() => {
    clearSearchResultsGif();
    clearSelectedGif();
  }, [clearSearchResultsGif, clearSelectedGif]);

  useEffect(() => {
    const fetchConversion = async () => {
      const fiatConversion = await mSatsToRawCurrency(route.params.amount);
      setRawMsatsAmount(route.params.amount);
      setDisplayAmount(formatMsatToSat(route.params.amount));
      setDisplayLabel(formatFiatValueToCurrency(fiatConversion, route.params.currencyCode || currencyCode));
    };
    fetchConversion();

    const backHandlerListener = () => {
      goBack();
      return true;
    };

    backHandler.addEventListener('hardwareBackPress', backHandlerListener);

    return () => {
      backHandler.removeEventListener('hardwareBackPress', backHandlerListener);
      clearSearchedLightningAddress();
      clearSelectedLightningAddress();
      clearPeerPaymentSearch();
      clearGifSelection();
    };
  }, [
    route.params.amount,
    route.params.currencyCode,
    currencyCode,
    clearSearchedLightningAddress,
    clearSelectedLightningAddress,
    clearPeerPaymentSearch,
    clearGifSelection,
  ]);

  const close = useCallback(() => {
    clearPeerPaymentSearch();
    clearSearchedLightningAddress();
    clearSelectedLightningAddress();
    clearGifSelection();
    goBack();
  }, [clearPeerPaymentSearch, clearSearchedLightningAddress, clearSelectedLightningAddress, clearGifSelection]);

  const goToPeerPaymentRoute = useCallback(
    ({ amount, unit }: Record<string, any>) => {
      navigation.navigateDeprecated(PEER_PAYMENT_ROUTE, {
        amount,
        unit,
      });
    },
    [navigation]
  );

  const handleQuickAction = useCallback(
    async (actionType: string) => {
      const hasSelectedLightningAddresses = lightningAddress.selectedAddresses.length > 0;
      const hasSelectedUsers = Object.values(peerPayment.selectedUsers).length > 0;
      const selectedArr = Object.values(peerPayment.selectedUsers);
      const totalNumberOfTransactions =
        Number(lightningAddress.selectedAddresses.length) + Number(Object.values(peerPayment.selectedUsers).length);

      if (hasSelectedLightningAddresses || hasSelectedUsers) {
        const bnWalletBalance = new BigNumber(wallet.data.balance);
        const totalAmountForTxs = new BigNumber(totalNumberOfTransactions).times(route.params.amount);

        if (actionType !== PEER_PAYMENT_TYPES.REQUEST && bnWalletBalance.isLessThan(totalAmountForTxs)) {
          return toastError('Not enough funds in the Wallet.');
        }

        const isFiat = route.params.unit === FIAT_UNIT;
        const bnAmount = new BigNumber(route.params.amount).toString(10);
        const amount = isFiat ? rawMsatsAmount : bnAmount;
        const isReq = actionType === PEER_PAYMENT_TYPES.REQUEST;

        if (isReq) {
          const payload = selectedArr.map((t: any) => ({
            ...t,
            amount,
            type: actionType,
            comment: peerPayment.description,
            senderId: t.userId,
            receiverId: account.data.id,
            senderWalletId: t.userWalletId,
            receiverWalletId: account.data.userWalletId,
            image: gifs.selectedGifUrl !== '' ? gifs.selectedGifUrl : null,
          }));
          createPeerPayments(actionType, payload);
        } else {
          const promises = [];
          if (!isProwlerUser({ email: account.data.email })) {
            const { success, error: authErr } = await authorizeAction(account.data.id, 'Verify to make this payment');
            if (!success) {
              throw new Error(TOUCH_ID_ERR_MSG[authErr]);
            }
          }

          if (lightningAddress.selectedAddresses.length > 0) {
            lightningAddress.selectedAddresses.forEach((addr) => {
              promises.push(
                doLnurlPay({
                  amount: bnAmount,
                  description: addr.commentAllowed ? peerPayment.description.slice(0, addr.commentAllowed) : null,
                  params: addr,
                  type: PaymentType.Lnurl,
                })
                  .then(({ paymentResponse }) => ({
                    success: true,
                    destination: addr.address,
                    ...paymentResponse,
                  }))
                  .catch((err) => ({
                    success: false,
                    message: err.description,
                    destination: addr.address,
                  }))
              );
            });
          }

          if (selectedArr.length > 0) {
            const payload = selectedArr.map((t: any) => ({
              ...t,
              amount,
              type: actionType,
              comment: peerPayment.description,
              receiverId: t.userId,
              senderId: account.data.id,
              receiverWalletId: t.userWalletId,
              senderWalletId: account.data.userWalletId,
              image: gifs.selectedGifUrl !== '' ? gifs.selectedGifUrl : null,
            }));
            promises.push(
              (async () => {
                const response = await createPeerPayments(actionType, payload);
                if (response) return response;
                return {
                  success: false,
                  message: 'Peer payments failed.',
                };
              })()
            );
          }

          if (promises.length > 0) {
            setIsPayButtonLoading(true);
            let responses = [];

            try {
              responses = await Promise.all(promises);
            } catch (error) {
              console.error('Error handling promises:', error);
            }

            const reportPayload = {
              error: [],
              success: [],
            };
            let allPromisesSuccessful = true;
            responses.forEach((response) => {
              if (Array.isArray(response)) {
                response.forEach((resp) => {
                  if (!resp.success) {
                    allPromisesSuccessful = false;
                    reportPayload.error.push(resp);
                  } else {
                    reportPayload.success.push(resp);
                  }
                });
              } else {
                const resp = response;

                if (!resp.success) {
                  allPromisesSuccessful = false;
                  reportPayload.error.push(resp);
                } else {
                  reportPayload.success.push(resp);
                }
              }
            });
            setIsPayButtonLoading(false);

            if (allPromisesSuccessful) {
              setTimeout(() => {
                goToPeerPaymentSendSuccessRoute();
                navigation.navigateDeprecated(PEER_PAYMENT_SEND_SUCCESS_ROUTE);
              }, 250);
            } else {
              setTimeout(() => {
                navigation.navigateDeprecated(SENDING_REPORT_ROUTE, {
                  payload: reportPayload,
                });
              }, 250);
            }
          }
        }
      } else {
        toastError('Please select a recipient and try again.');
      }
    },
    [
      account.data.id,
      rawMsatsAmount,
      wallet.data.balance,
      route.params.amount,
      route.params.unit,
      peerPayment.description,
      peerPayment.selectedUsers,
      gifs.selectedGifUrl,
      lightningAddress.selectedAddresses,
      createPeerPayments,
      authorizeAction,
      doLnurlPay,
      toastError,
      goToPeerPaymentSendSuccessRoute,
      navigation,
    ]
  );

  const createInvoiceFn = useCallback(async () => {
    const isFiat = route.params.unit === FIAT_UNIT;
    const bnAmount = new BigNumber(route.params.amount).toString(10);
    const amount = isFiat ? rawMsatsAmount : bnAmount;

    await zebe(
      createInvoice({
        amount,
        walletId: account.data.userWalletId,
        description: peerPayment.description || 'ZBD',
      })
    );
  }, [
    route.params.unit,
    route.params.amount,
    rawMsatsAmount,
    createInvoice,
    account.data.userWalletId,
    peerPayment.description,
  ]);

  const handleInfo = useCallback(() => {
    const alertPayload =
      title === REQUEST_TITLE
        ? {
            title: 'Requesting Funds',
            description: Object.keys(peerPayment.selectedUsers).length
              ? 'You are sending requests directly to other ZBD users. To create a normal invoice QR code simply remove all selected users.'
              : 'Use this to request funds from other ZBD users. To create a regular invoice QR code that anyone can pay, click Create Invoice below.',
          }
        : {
            title: 'Sending Payments',
            description:
              'Use this feature to send payments to other ZBD users or Lightning Addresses. If a user does not have a ZBD account or Lightning Address, ask them for an invoice QR code you can scan using the camera on the main page.',
          };
    return alert(alertPayload as AlertPropsType);
  }, [title, peerPayment.selectedUsers]);

  const peerPaymentType = useMemo(
    () => (title === REQUEST_TITLE ? PEER_PAYMENT_TYPES.REQUEST : PEER_PAYMENT_TYPES.SEND),
    []
  );

  const handleQuickActionMemo = useCallback(
    () => handleQuickAction(peerPaymentType),
    [handleQuickAction, peerPaymentType]
  );

  const renderActions = useMemo(() => {
    const noDirectRecipient = Object.keys(peerPayment.selectedUsers).length === 0;
    const hasLightningAddressesSelected = lightningAddress.selectedAddresses.length;
    const hasPeersSelected = Object.keys(peerPayment.selectedUsers).length;
    const totalSelected = Number(hasLightningAddressesSelected) + Number(hasPeersSelected);
    const hasRecipientsSelected = totalSelected > 0;
    const payButtonIsDisabled = title === PAY_TITLE && !hasRecipientsSelected;

    if (title === REQUEST_TITLE) {
      return noDirectRecipient ? (
        <BottomActions
          isFixed
          hasTwoButtons={false}
          buttonOneType={PRIMARY_BUTTON}
          buttonOneLabel="Create Invoice"
          buttonOneIcon={ICONS.Z_QR_CODE}
          buttonOneOnPress={createInvoiceFn}
          buttonOneIsLoading={wallet.isFetching}
        />
      ) : (
        <BottomActions
          isFixed
          hasTwoButtons={false}
          buttonOneLabel={title}
          buttonOneType={PRIMARY_BUTTON}
          buttonOneIcon={ICONS.CHECK_CIRCLE}
          buttonOneIsDisabled={hasPeersSelected === 0}
          buttonOneIsLoading={peerPayment.isFetching}
          buttonOneOnPress={handleQuickActionMemo}
        />
      );
    }

    return (
      <BottomActions
        isFixed
        hasTwoButtons={false}
        buttonOneLabel={title}
        buttonOneType={PRIMARY_BUTTON}
        buttonOneIcon={ICONS.CHECK_CIRCLE}
        buttonOneIsLoading={isPayButtonLoading}
        buttonOneIsDisabled={payButtonIsDisabled}
        buttonOneOnPress={handleQuickActionMemo}
        buttonOneTestID={PAY_BTN}
        buttonOneAccessibilityLabel={PAY_BTN}
      />
    );
  }, [
    peerPayment.selectedUsers,
    title,
    lightningAddress.selectedAddresses,
    createInvoiceFn,
    handleQuickAction,
    wallet.isFetching,
    peerPayment.isFetching,
    isPayButtonLoading,
  ]);

  const contentContainerStyleMemo = useMemo(
    () => [styles.content, { backgroundColor: theme.colors.createInvoiceBackground }],
    [theme.colors.createInvoiceBackground]
  );

  return (
    <ScreenWrapperContainer
      testID={PAY_REQUEST_SCREEN_WRAPPER_ID}
      style={[styles.wrapper, { backgroundColor: theme.colors.createInvoiceBackground }]}
    >
      <NavBarContainer title={title} leftIconName={ICONS.ARROW_LEFT} leftIconOnPress={close} />
      <KeyboardScrollView contentContainerStyle={contentContainerStyleMemo}>
        <TopPadding />
        <View style={[styles.top, { backgroundColor: theme.colors.createInvoiceBackground }]}>
          <SectionTitle label="Amount" />
          <MainDetail
            label={'SATS'}
            value={displayAmount}
            secondaryLabel={displayLabel}
            hasMultiplier={Object.keys(peerPayment.selectedUsers).length > 1}
            multiplierValue={String(
              Number(lightningAddress.selectedAddresses.length) + Number(Object.keys(peerPayment.selectedUsers).length)
            )}
          />
        </View>
        <View style={styles.bottom}>
          <View style={styles.details}>
            <View style={styles.sectionWrapper}>
              <SectionTitle noBorderBottom label={title === PAY_TITLE ? 'To' : 'From'} />
              <AnimatedTouchable style={styles.helperIcon} onPress={handleInfo}>
                <Icon size={18} color={theme.colors.sectionTitleText} name={ICONS.INFO} />
              </AnimatedTouchable>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              testID={SELECT_RECIPIENTS_BTN}
              accessibilityLabel={SELECT_RECIPIENTS_BTN}
              onPress={() => goToPeerPaymentRoute({ unit: route.params.unit, amount: route.params.amount })}
              style={[
                styles.toInputWrapper,
                {
                  borderBottomColor: theme.colors.textInputBorder,
                  backgroundColor: theme.colors.textInputBackground,
                },
              ]}
            >
              {Object.keys(peerPayment.selectedUsers).length > 0 || lightningAddress.selectedAddresses.length > 0 ? (
                <View style={styles.tagsWrapper}>
                  {lightningAddress.selectedAddresses.map((addr: Record<string, any>) => (
                    <View
                      key={addr.address}
                      style={[styles.tagWrapper, { backgroundColor: theme.colors.peerPaymentSelectedTagBackground }]}
                    >
                      <Text style={[styles.tagText, { color: theme.colors.peerPaymentSelectedTagText }]}>
                        {addr.address}
                      </Text>
                    </View>
                  ))}
                  {Object.keys(peerPayment.selectedUsers).map((userId: string) => (
                    <View
                      key={userId}
                      style={[styles.tagWrapper, { backgroundColor: theme.colors.peerPaymentSelectedTagBackground }]}
                    >
                      <Text style={[styles.tagText, { color: theme.colors.peerPaymentSelectedTagText }]}>
                        {peerPayment.selectedUsers[userId].username}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <View style={styles.anyoneWrapper}>
                  <Text style={[styles.anyoneText, { color: theme.colors.listItemDescription }]}>
                    {title === PAY_TITLE ? 'Select Recipient(s)' : 'Anyone can pay'}
                  </Text>
                  <Icon size={20} name={ICONS.ARROW_RIGHT} color={theme.colors.listItemSecondaryIcon} />
                </View>
              )}
            </TouchableOpacity>
            <SectionTitle label="Note" />
            <View
              style={[
                styles.inputWrapper,
                {
                  borderBottomColor: theme.colors.textInputBorder,
                  backgroundColor: theme.colors.textInputBackground,
                },
              ]}
            >
              <TextInput
                value={peerPayment.description}
                style={[
                  styles.input,
                  {
                    marginRight: Object.keys(peerPayment.selectedUsers).length === 0 ? 0 : 55,
                    color: theme.colors.textInputText,
                  },
                ]}
                maxLength={140}
                placeholder={'Split bill with John'}
                onChangeText={(val) => setPeerPaymentDescription(val)}
                placeholderTextColor={theme.colors.textInputPlaceholder}
              />
            </View>
          </View>
        </View>
      </KeyboardScrollView>
      {renderActions}
    </ScreenWrapperContainer>
  );
};
