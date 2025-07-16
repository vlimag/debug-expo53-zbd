/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import { ScrollView, View, Image, StyleSheet, Pressable } from 'react-native';
import Intercom, { IntercomContent } from '@intercom/intercom-react-native';
import { useTheme } from 'styled-components';
import { CSSProp } from 'styled-components/native/dist/types';

// Actions
import { fetchVoucherByTxId } from '../actions/fetch-vouchers';
import { revokeVoucher } from '../actions/revoke-voucher';

// Utils
import { formatDateTimeFull } from '../utils/datetime';
import { getCounterpartyDetailsFromStore } from '../utils/peer-payment';
import { formatMsatToSat } from '../utils/amounts';
import { getListItemDetails } from '../utils/list-item';
import { typo, spacing } from '../theme';

// Hooks
import { useScreen } from '../hooks/useScreen';
import { goBack, navigate } from '../router/navigation-service';
import {
  decipherAES,
  getImageDataURI,
  successActionUrlClick,
  localGetLnurlPaidStuff,
  LnurlPaidStuff,
} from '../utils/lnurl';
import { saveToClipboard } from '../utils/clipboard';

// Components
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';
import { DetailListItem } from '../components/detail-list-item';
import { BottomActions } from '../components/bottom-actions';
import { NavBarContainer } from '../containers/nav-bar';
import { TableRow, TableWrapper } from '../components/table';
import { ValuesComp } from '../components/deposits/deposit-success';
import { Icon } from '../components/icon';
import { UserDesc } from '../components/atoms/transaction-details/user-description';
import { UserMe } from '../components/atoms/transaction-details/user-me';
import { MemoizedDisclosure } from '../components/atoms/transaction-details/disclosure';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { useAppDispatch } from '../hooks/redux';

// Constants
import { PRIMARY_BUTTON } from '../constants/buttons';
import { ICONS } from '../constants/icons';
import { VOUCHER_DETAILS_ROUTE, CREATE_INVOICE_SUCCESS_ROUTE } from '../constants/routes';
import {
  TRANSACTION_FLOWS,
  TRANSACTION_TYPES,
  TRANSACTION_STATUS,
  LINKED_ACCOUNT_PAYMENT,
  BANXA_BUY,
  PROCESSING,
  REVOKE_VOUCHER,
  REDEEM_VOUCHER,
  CREATE_VOUCHER,
} from '../constants/transactions';

// Services
import { mSatsToRawCurrency } from '../services/currency';

// Selectors
import { selectAccountWalletId } from '../selectors/account';

// Types
import { PeerPaymentRootType } from '../types/peer-payment';
import { WalletRootType } from '../types/wallet/wallet';
import { VoucherType } from '../types/wallet/voucher';
import { TransactionType } from '../types/wallet/transaction';
import { AppSettingRootType } from '../types/app/app-setting';

const PAGE_TITLE = 'Transaction';

const createStyles = (screenWidth: number) =>
  StyleSheet.create({
    wrapper: {
      flex: 1,
      flexDirection: 'column',
    },
    content: {
      alignItems: 'center',
      justifyContent: 'flex-start',
    },
    details: {
      width: screenWidth - spacing.base * 6,
    },
    detailsWithViewQRCode: {
      paddingTop: 10,
    },
    lnurlImageWrapper: {},
    lnurlImage: {
      width: 100,
      height: 120,
    },
  });

const TransactionIcon = styled.Image`
  width: 34px;
  height: 34px;
  margin: 20px;
`;

const TransactionTitle = styled.Text`
  font-family: ${typo.main.regular};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.large}px;
  margin-top: -8px;
`;

const TransactionDescription = styled(TransactionTitle)`
  font-size: ${typo.size.medium}px;
  margin: 20px;
`;

const TransactionTime = styled(TransactionTitle)`
  font-size: ${typo.size.medium}px;
  margin-top: 0px;
`;

const ValuesWrapper = styled.View`
  width: 100%;
  margin: ${spacing.base / 2}px 0;
`;

const RevokeLabel = styled.Text`
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.small}px;
`;

const RevokeVoucherWrapper = styled.TouchableOpacity`
  width: 100%;
  align-items: center;
  margin-top: 8px;
`;

const BanxaFeeText = styled.Text`
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.small}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

type Props = {
  wallet?: WalletRootType;
  route: {
    params: TransactionType;
  };
  voucher?: VoucherType;
  appSetting?: AppSettingRootType;
  peerPayment?: PeerPaymentRootType;
};

// Data is hubDB structure

const handleGoToVoucher: Function = ({ single, params }: { single: VoucherType; params: TransactionType }) =>
  navigate(VOUCHER_DETAILS_ROUTE, { voucher: single, transaction: params });
const handleGoToInvoice: Function = (params: TransactionType) => {
  navigate(CREATE_INVOICE_SUCCESS_ROUTE, {
    amount: params.amount,
    invoice: params.invoiceRequest,
    description: params.description,
    expiresAt: params.invoiceExpiresAt,
  });
};

export const TransactionDetailsScreen = (props: Props) => {
  const { screenWidth } = useScreen();
  const styles = createStyles(screenWidth);
  const [lnurlPay, setLnurlPay] = useState<LnurlPaidStuff | boolean>(false);
  const [isVoucher, setIsVoucher] = useState<boolean>(false);
  const walletId = useSelector(selectAccountWalletId);
  const [fiat, setFiat] = useState(0);
  const dispatch = useAppDispatch();
  const theme = useTheme();
  useAndroidBackButton();

  const {
    peerPayment: { recentUsers, entityMap },
    wallet: {
      data: { preferredCurrencyISOCode },
    },
    route: { params },
    voucher: { single },
  } = props;

  // NOTE: Mapping of Transaction IDs
  //
  // This is used for users of the app to be able to reference back
  // to ZEBEDEE support team on support cases. We are using the first 8
  // digits on the transaction record UUID as it's enough to identify
  // said transaction given the high randomness of these UUIDs
  const friendlyTxId = String(params.id).slice(0, 8).toUpperCase();

  const handleFiat = async () => setFiat(await mSatsToRawCurrency((params.amount || 0) as number));

  useEffect(() => {
    handleFiat();
  }, []);

  // Init variables
  const isPayment =
    params.type === TRANSACTION_TYPES.PAYMENT || params.type === TRANSACTION_TYPES.LIGHTNING_ADDRESS_PAYMENT;
  const isPeerPayment = params.type === TRANSACTION_TYPES.PEER_PAYMENT;

  const handleBanxaDesc = () => (params.status === PROCESSING ? 'Purchase is processing' : 'Purchase complete');

  let description =
    // eslint-disable-next-line no-nested-ternary
    params.type === LINKED_ACCOUNT_PAYMENT
      ? 'Sats have been transferred'
      : params.type === BANXA_BUY
      ? handleBanxaDesc()
      : (single && params.description?.toLowerCase().includes('revoke')) ||
        params.description?.toLowerCase().includes('redeemed')
      ? 'ZBD Voucher'
      : params.description;
  if (params.staticChargeId) {
    description = 'zbd.gg Payment';
  }

  if (isPeerPayment) {
    const peerPaymentIsReceiving = params.flow === TRANSACTION_FLOWS.CREDIT;
    description = peerPaymentIsReceiving ? 'Payment Received' : 'Payment Sent';
  }

  // Receiving Wallet Details
  const itemDetailsReceiving: {
    label: string;
    value: string | React.JSX.Element;
    fiat?: string;
    totalAmount?: number;
    noBtcIcon?: boolean;
    RightDescComp?: () => React.JSX.Element;
    onPress?: () => void;
  }[] = [
    {
      label: 'Amount',
      value: `${formatMsatToSat(params.amount)} sats`,
    },
    {
      label: `Total Sats`,
      fiat: preferredCurrencyISOCode || 'USD',
      value: '',
      totalAmount: parseInt(String(params.amount)) + parseInt(String(params.fee || 0)),
    },
    {
      label: 'Transaction ID',
      value: friendlyTxId,
      noBtcIcon: true,
      RightDescComp: () => <Icon name={ICONS.CLIPBOARD} color={theme.colors.textPrimary} size={16} />,
      onPress: () => saveToClipboard(params.id, 'Copied transaction ID to clipboard'),
    },
  ];

  if (params?.charge?.staticChargeData?.senderName) {
    itemDetailsReceiving.splice(4, 0, {
      label: 'Sender',
      value: params.charge.staticChargeData.senderName,
    });
  }

  const BanxaFeeDetails = () => {
    const handleLink = () => {
      Intercom.presentContent(IntercomContent.articleWithArticleId('9199246'));
    };
    return (
      <Pressable onPress={handleLink}>
        <BanxaFeeText>
          {`See Banxa confirmation \nemail`}
          <View style={{ paddingLeft: 4 }}>
            <Icon name={ICONS.INFO} color={theme.colors.textPrimary} size={12} />
          </View>
        </BanxaFeeText>
      </Pressable>
    );
  };

  itemDetailsReceiving.splice(1, 0, {
    label: 'Fee',
    value: params.type === BANXA_BUY ? <BanxaFeeDetails /> : `${(Number(params.fee) || 0) / 1000} sats`,
    noBtcIcon: params.type === BANXA_BUY,
  });

  // Paying Wallet Details
  const itemDetailsSending: {
    label: string;
    value: string | React.JSX.Element;
    fiat?: string;
    totalAmount?: number;
    noBtcIcon?: boolean;
    RightDescComp?: () => React.JSX.Element;
    onPress?: () => void;
    rowDesc?: string;
    type?: string;
  }[] = [
    {
      label: 'Amount',
      value: `${formatMsatToSat(params.amount)} sats`,
    },
    {
      label: 'Fee',
      value: `${formatMsatToSat(params.fee || 0)} sats`,
    },
    {
      label: `Total Sats`,
      fiat: preferredCurrencyISOCode || 'USD',
      value: '',
      totalAmount: parseInt(params.amount) + parseInt(String(params.fee || 0)),
    },
    {
      label: 'Transaction ID',
      value: friendlyTxId,
      noBtcIcon: true,
      RightDescComp: () => <Icon name={ICONS.CLIPBOARD} />,
      onPress: () => saveToClipboard(params.id, 'Copied transaction ID to clipboard'),
    },
  ];

  if (typeof lnurlPay === 'object') {
    // if (false) {
    if (lnurlPay.domain && lnurlPay.metadata) {
      const decodedMetadata = JSON.parse(String(lnurlPay.metadata));
      const image = getImageDataURI(decodedMetadata);

      if (lnurlPay.chosenComment) {
        itemDetailsSending.unshift({
          label: 'Comment Sent',
          value: lnurlPay.chosenComment,
        });
      }

      if (image) {
        itemDetailsSending.unshift({
          label: 'Image',
          value: image,
          type: 'image',
        });
      }

      if (lnurlPay.domain && lnurlPay.username) {
        itemDetailsSending.unshift({
          label: 'Paid To',
          value: `${lnurlPay.username}@${lnurlPay.domain}`,
        });
      }
    }
    const plaintext =
      lnurlPay?.successAction?.tag === 'aes'
        ? decipherAES(lnurlPay.successAction.ciphertext, lnurlPay.successAction.iv, lnurlPay.preimage)
        : '';

    if (lnurlPay.successAction && lnurlPay.successAction.tag) {
      switch (lnurlPay.successAction.tag) {
        case 'message':
          itemDetailsSending.push({
            label: 'Message From Payee',
            value: lnurlPay.successAction.message,
          });
          break;
        case 'url':
          itemDetailsSending.push({
            label: 'Open Receipt URL',
            value: lnurlPay.successAction.description,
            onPress: () => successActionUrlClick(lnurlPay.successAction.url),
          });
          break;
        case 'aes':
          itemDetailsSending.push({
            label: 'Message from Payee',
            value: lnurlPay.successAction.description,
          });
          itemDetailsSending.push({
            label: 'Value from Payee',
            value: plaintext,
            onPress: () => successActionUrlClick(plaintext),
          });
          break;
        default:
          break;
      }
    }
  }

  // Details to map
  const itemsMap: any = isPayment ? itemDetailsSending : itemDetailsReceiving;

  // Transaction Pending can see Invoice again
  const pendingTx = params.status === TRANSACTION_STATUS.PENDING;
  const reqPaymentTx = params.type === TRANSACTION_TYPES.CHARGE;
  const showViewQRCode = pendingTx && reqPaymentTx;

  // Detail Styles
  const detailStyles: CSSProp = useMemo(() => [styles.details], []);
  if (showViewQRCode) {
    detailStyles.push(styles.detailsWithViewQRCode);
  }

  const counterparty = useMemo(
    () =>
      getCounterpartyDetailsFromStore({
        description: params.description,
        peerPaymentCounterpartyId: params.peerPaymentCounterpartyId,
        recentUsers,
        entityMap,
        bolt11: params.invoiceRequest
          ? {
              invoiceRequest: params.invoiceRequest,
              flow: params.flow,
            }
          : null,
      }),
    [params]
  );

  const handleInit = useCallback(async () => {
    const { id: txId } = params;
    await setIsVoucherHandler();
    const lnurlPayStuff = await localGetLnurlPaidStuff(txId);
    if (lnurlPayStuff) setLnurlPay(lnurlPayStuff);
  }, [params]);

  useEffect(() => {
    handleInit();
  }, []);

  const handleRevokeVoucher = useCallback(async () => {
    await dispatch(revokeVoucher({ code: single.code, walletId, customAction: goBack }));
  }, [single]);

  const setIsVoucherHandler: Function = useCallback(async () => {
    const { id, type } = params;
    const isVoucher = type === TRANSACTION_TYPES.CREATE_VOUCHER || type === TRANSACTION_TYPES.REVOKE_VOUCHER;

    if (isVoucher) await dispatch(fetchVoucherByTxId(id, type));

    setIsVoucher(isVoucher);
  }, [params]);

  const renderNavBar: Function = useCallback(
    () => (
      <NavBarContainer
        title={PAGE_TITLE}
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        leftIconColor={theme.colors.textPrimary}
      />
    ),
    []
  );

  const renderTopSection = useCallback(() => {
    const transactionDetails = getListItemDetails(params.type, params.status, theme, params.flow);
    return (
      <>
        {transactionDetails.iconImage && <TransactionIcon source={transactionDetails.iconImage} />}
        <TransactionTitle>{transactionDetails.title || ''}</TransactionTitle>
        <TransactionTime>{formatDateTimeFull(params.created_at || params.createdAt)}</TransactionTime>
        <TransactionDescription>
          "{params.peerPaymentComment || params.staticChargeComment || description}"
        </TransactionDescription>
      </>
    );
  }, [params]);

  const handleUserRow = useCallback(
    ({ RightComp, title }) => <TableRow title={title} flexRight={2} RightComp={RightComp} />,
    []
  );

  const CounterParty = useCallback(
    () => (
      <UserDesc
        username={counterparty?.name}
        image={
          counterparty?.image ? { uri: counterparty.image } : counterparty?.localImage ? counterparty?.localImage : null
        }
        hideDomain={counterparty?.hideDomain}
      />
    ),
    [counterparty]
  );

  const handleVoucherStatus = useCallback(() => {
    const handleStatus = () => {
      const { type } = params;
      if (type === REVOKE_VOUCHER) return 'Revoked';
      if (type === REDEEM_VOUCHER) return 'Redeemed';
      if (type === CREATE_VOUCHER) return 'Pending';
    };
    const status = handleStatus();
    return status && <TableRow title={'Status'} desc={status} noBtcIcon />;
  }, [params]);

  const handleVoucherCode = useCallback(() => {
    const voucherCode = single?.code;
    return voucherCode && <TableRow title={'Code'} desc={voucherCode} noBtcIcon />;
  }, [single]);

  const renderTopSummary = useCallback(() => {
    const isCredit = params.flow === TRANSACTION_FLOWS.CREDIT;
    const FromComponent = isCredit && counterparty ? CounterParty : !isCredit ? UserMe : null;
    const ToComponent = !isCredit && counterparty ? CounterParty : isCredit ? UserMe : null;
    return (
      <TableWrapper style={{ marginBottom: spacing.base, marginTop: 0 }}>
        {FromComponent &&
          handleUserRow({
            title: 'From',
            RightComp: FromComponent,
          })}
        {ToComponent &&
          handleUserRow({
            title: 'To',
            RightComp: ToComponent,
          })}
        {handleVoucherStatus()}
        {isVoucher && handleVoucherCode()}
      </TableWrapper>
    );
  }, [counterparty, isVoucher]);

  return (
    <ScreenWrapperContainer
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.colors.background,
        },
      ]}
    >
      {renderNavBar()}
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            backgroundColor: theme.colors.background,
          },
        ]}
      >
        <TopPadding />
        {renderTopSection()}
        {/* @ts-ignore */}
        <View style={detailStyles}>
          {renderTopSummary()}
          <TableWrapper>
            {(itemsMap || []).map((item) => {
              if (item && item.type === 'image') {
                return (
                  <DetailListItem
                    {...item}
                    key={item.label}
                    onRenderValue={() => (
                      <View style={styles.lnurlImageWrapper}>
                        <Image
                          style={styles.lnurlImage}
                          source={{
                            uri: getImageDataURI(
                              JSON.parse(String(typeof lnurlPay === 'object' ? lnurlPay.metadata : '{}'))
                            ),
                          }}
                        />
                      </View>
                    )}
                  />
                );
              }
              if (item.fiat) {
                item.rowDesc = '*based on BTC price on time of transaction';
                item.RightComp = () => (
                  <ValuesWrapper>
                    <ValuesComp iconSize={18} selectedValue={item.totalAmount} fiatValue={fiat} />
                  </ValuesWrapper>
                );
              }
              return (
                <TableRow
                  rowDesc={item.rowDesc}
                  title={item.label}
                  desc={item.value}
                  RightComp={item.RightComp || undefined}
                  RightDescComp={item.RightDescComp || undefined}
                  key={item.label}
                  onPress={item.onPress}
                  noBtcIcon={!!item.noBtcIcon}
                  secBg={!!item.fiat}
                />
              );
            })}
          </TableWrapper>
        </View>
        <MemoizedDisclosure />
        {showViewQRCode && (
          <BottomActions
            isFixed
            isVertical
            buttonOneLabel="View QR Code"
            buttonOneType={PRIMARY_BUTTON}
            buttonOneIcon={ICONS.MAXIMIZE}
            buttonOneOnPress={() => handleGoToInvoice(params)}
          />
        )}
        {isVoucher && (
          <>
            <BottomActions
              isFixed
              buttonOneLabel="View Voucher"
              buttonOneType={PRIMARY_BUTTON}
              buttonOneOnPress={() => handleGoToVoucher({ single, params })}
            />
            {params.type === CREATE_VOUCHER && (
              <RevokeVoucherWrapper onPress={handleRevokeVoucher}>
                <RevokeLabel>Revoke Voucher</RevokeLabel>
              </RevokeVoucherWrapper>
            )}
          </>
        )}
      </ScrollView>
    </ScreenWrapperContainer>
  );
};
