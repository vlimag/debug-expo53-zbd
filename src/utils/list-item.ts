/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import { DefaultTheme } from 'styled-components/native';

// Constants
import { TRANSACTION_TYPES, TRANSACTION_STATUS, TRANSACTION_FLOWS } from '../constants/transactions';
import { ICONS } from '../constants/icons';

// Assets
import sentIcon from '../assets/images/icons/payment-sent-icon.png';
import receivedIcon from '../assets/images/icons/payment-received-icon.png';
import pendingIcon from '../assets/images/icons/payment-pending-icon.png';

export type TransactionDetailsType = {
  bgColor?: string;
  iconName?: string;
  iconImage?: string;
  title?: string;
  type?: string;
};

export const getListItemDetails = (
  transactionType: string,
  transactionStatus: string,
  theme: DefaultTheme,
  flow: string = ''
): TransactionDetailsType => {
  let type;
  let title;
  let bgColor;
  let iconName;
  let iconImage;
  let paymentText;
  let receiptText;
  let paymentIcon;

  const handleTitle = () => {
    if (flow === TRANSACTION_FLOWS.CREDIT) return receiptText;
    if (flow === TRANSACTION_FLOWS.DEBIT) return paymentText;
    return paymentText;
  };

  switch (transactionStatus) {
    case TRANSACTION_STATUS.COMPLETED:
      paymentText = 'Payment Sent';
      receiptText = 'Payment Received';
      paymentIcon = ICONS.ARROW_DOWN;
      break;
    case TRANSACTION_STATUS.PENDING:
      paymentText = 'Pending Payment';
      receiptText = 'Pending Request';
      paymentIcon = ICONS.LOADER;
      break;
    case TRANSACTION_STATUS.ERROR:
      paymentText = 'Payment Failed';
      receiptText = 'Request Failed';
      paymentIcon = ICONS.CLOSE;
      break;
    case TRANSACTION_STATUS.FAILED:
      paymentText = 'Payment Failed';
      receiptText = 'Request Failed';
      paymentIcon = ICONS.CLOSE;
      break;
    default:
      paymentText = 'Pending Payment';
      receiptText = 'Pending Request';
      paymentIcon = ICONS.ARROW_DOWN;
      break;
  }

  switch (transactionType) {
    case TRANSACTION_TYPES.INITIAL_BALANCE:
      iconName = ICONS.USER_CHECK;
      bgColor = theme.colors.initialBalanceTransaction;
      title = 'Created Account';
      break;
    case TRANSACTION_TYPES.REDEEM_VOUCHER:
      iconName = ICONS.LAYERS;
      iconImage = receivedIcon;
      bgColor = theme.colors.redeemVoucherTransaction;
      title = 'Redeemed Voucher';
      break;
    case TRANSACTION_TYPES.CREATE_VOUCHER:
      iconName = ICONS.LAYERS;
      iconImage = sentIcon;
      bgColor = theme.colors.createVoucherTransaction;
      title = 'Pending Voucher';
      break;
    case TRANSACTION_TYPES.REVOKE_VOUCHER:
      iconName = ICONS.LAYERS;
      iconImage = receivedIcon;
      bgColor = theme.colors.revokeVoucherTransaction;
      title = 'Revoked Voucher';
      break;
    case TRANSACTION_TYPES.PAYMENT:
    case TRANSACTION_TYPES.LIGHTNING_ADDRESS_PAYMENT:
      iconName = ICONS.CHECK_CIRCLE;
      bgColor = theme.colors.paymentTransaction;
      title = paymentText;
      iconImage = sentIcon;
      if (transactionStatus === TRANSACTION_STATUS.FAILED) {
        bgColor = theme.colors.expiredTransaction;
        iconName = ICONS.CLOSE;
        title = 'Payment Failed';
      }
      break;
    case TRANSACTION_TYPES.PEER_PAYMENT:
      iconName = ICONS.CHECK_CIRCLE;
      iconImage = sentIcon;
      bgColor = theme.colors.paymentTransaction;
      title = handleTitle();
      break;
    case TRANSACTION_TYPES.CHARGE:
      iconName = paymentIcon;
      iconImage = receivedIcon;
      bgColor = theme.colors.chargeTransaction;
      title = receiptText;

      if (transactionStatus === TRANSACTION_STATUS.PENDING) {
        bgColor = theme.colors.pendingTransaction;
      }

      if (transactionStatus === TRANSACTION_STATUS.ERROR) {
        bgColor = theme.colors.errorTransaction;
      }

      if (transactionStatus === TRANSACTION_STATUS.EXPIRED) {
        bgColor = theme.colors.expiredTransaction;
        iconName = ICONS.CLOSE;
        title = 'Request Expired';
      }

      if (transactionStatus === TRANSACTION_STATUS.FAILED) {
        bgColor = theme.colors.expiredTransaction;
        iconName = ICONS.CLOSE;
        title = 'Request Failed';
      }

      break;
    case TRANSACTION_TYPES.BTS_TOP_UP:
      iconName = ICONS.CHECK_CIRCLE;
      iconImage = receivedIcon;
      bgColor = theme.colors.paymentTransaction;
      title = 'Bitstamp Transfer';

      if (transactionStatus === TRANSACTION_STATUS.PENDING) {
        iconName = ICONS.LOADER;
        bgColor = theme.colors.pendingTransaction;
      }

      break;
    case TRANSACTION_TYPES.SYSTEM:
      iconName = ICONS.ARROW_DOWN;
      iconImage = receivedIcon;
      bgColor = theme.colors.initialBalanceTransaction;
      title = 'ZEBEDEE paid you';
      break;
    case TRANSACTION_TYPES.EXTERNAL_CHARGE:
      iconName = ICONS.ARROW_DOWN;
      iconImage = receivedIcon;
      bgColor = theme.colors.initialBalanceTransaction;
      title = 'External Payment';
      break;
    case TRANSACTION_TYPES.LINKED_ACCOUNT_PAYMENT:
      iconName = ICONS.CHECK_CIRCLE;
      iconImage = sentIcon;
      bgColor = theme.colors.paymentTransaction;
      title = 'Withdraw';
      type = 'Linked Account Payment';
      break;
    case TRANSACTION_TYPES.MOONPAY_TOPUP:
      iconName = ICONS.ARROW_DOWN;
      iconImage = receivedIcon;
      bgColor = theme.colors.initialBalanceTransaction;
      title = 'MoonPay Top-Up';
      break;
    case TRANSACTION_TYPES.BANXA_BUY:
      iconName = ICONS.ARROW_DOWN;
      iconImage = receivedIcon;
      bgColor = theme.colors.initialBalanceTransaction;
      title = 'Buy Bitcoin';
      if (transactionStatus === TRANSACTION_STATUS.PENDING) {
        iconName = ICONS.LOADER;
        iconImage = pendingIcon;
        bgColor = theme.colors.pendingTransaction;
      }

      break;
    default:
      iconName = ICONS.LOADER;
      bgColor = theme.colors.loadingTransaction;
      title = 'Pending Transaction';
      break;
  }

  if (flow === TRANSACTION_FLOWS.CREDIT) iconImage = receivedIcon;
  if (flow === TRANSACTION_FLOWS.DEBIT) iconImage = sentIcon;

  return {
    bgColor,
    iconName,
    iconImage,
    title,
    type,
  };
};
