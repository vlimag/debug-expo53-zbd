import { DefaultTheme } from 'styled-components/native';

// Utils
import { getListItemDetails, TransactionDetailsType } from '../../utils/list-item';

// Constants
import { ICONS } from '../../constants/icons';
import { TRANSACTION_TYPES, TRANSACTION_STATUS, TRANSACTION_FLOWS } from '../../constants/transactions';

// Assets
import sentIcon from '../../assets/images/icons/payment-sent-icon.png';
import receivedIcon from '../../assets/images/icons/payment-received-icon.png';
import pendingIcon from '../../assets/images/icons/payment-pending-icon.png';

const theme: DefaultTheme = {
  colors: {
    initialBalanceTransaction: '#fff',
    redeemVoucherTransaction: '#fff',
    createVoucherTransaction: '#fff',
    revokeVoucherTransaction: '#fff',
    paymentTransaction: '#fff',
    expiredTransaction: '#fff',
    chargeTransaction: '#fff',
    pendingTransaction: '#fff',
    errorTransaction: '#fff',
    loadingTransaction: '#fff',
  },
};

describe('getListItemDetails', () => {
  it('should return correct details for INITIAL_BALANCE transaction', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.INITIAL_BALANCE,
      TRANSACTION_STATUS.COMPLETED,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.initialBalanceTransaction,
      iconName: ICONS.USER_CHECK,
      iconImage: undefined,
      title: 'Created Account',
      type: undefined,
    });
  });

  it('should return correct details for REDEEM_VOUCHER transaction', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.REDEEM_VOUCHER,
      TRANSACTION_STATUS.COMPLETED,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.redeemVoucherTransaction,
      iconName: ICONS.LAYERS,
      iconImage: receivedIcon,
      title: 'Redeemed Voucher',
      type: undefined,
    });
  });

  it('should return correct details for CREATE_VOUCHER transaction', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.CREATE_VOUCHER,
      TRANSACTION_STATUS.COMPLETED,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.createVoucherTransaction,
      iconName: ICONS.LAYERS,
      iconImage: sentIcon,
      title: 'Pending Voucher',
      type: undefined,
    });
  });

  it('should return correct details for REVOKE_VOUCHER transaction', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.REVOKE_VOUCHER,
      TRANSACTION_STATUS.COMPLETED,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.revokeVoucherTransaction,
      iconName: ICONS.LAYERS,
      iconImage: receivedIcon,
      title: 'Revoked Voucher',
      type: undefined,
    });
  });

  it('should return correct details for PAYMENT transaction with FAILED status', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.PAYMENT,
      TRANSACTION_STATUS.FAILED,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.expiredTransaction,
      iconName: ICONS.CLOSE,
      iconImage: sentIcon,
      title: 'Payment Failed',
      type: undefined,
    });
  });

  it('should return correct details for LIGHTNING_ADDRESS_PAYMENT transaction with COMPLETED status', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.LIGHTNING_ADDRESS_PAYMENT,
      TRANSACTION_STATUS.COMPLETED,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.paymentTransaction,
      iconName: ICONS.CHECK_CIRCLE,
      iconImage: sentIcon,
      title: 'Payment Sent',
      type: undefined,
    });
  });

  it('should return correct details for PEER_PAYMENT transaction with CREDIT flow', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.PEER_PAYMENT,
      TRANSACTION_STATUS.COMPLETED,
      theme,
      TRANSACTION_FLOWS.CREDIT
    );
    expect(result).toEqual({
      bgColor: theme.colors.paymentTransaction,
      iconName: ICONS.CHECK_CIRCLE,
      iconImage: receivedIcon,
      title: 'Payment Received',
      type: undefined,
    });
  });

  it('should return correct details for CHARGE transaction with PENDING status', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.CHARGE,
      TRANSACTION_STATUS.PENDING,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.pendingTransaction,
      iconName: ICONS.LOADER,
      iconImage: receivedIcon,
      title: 'Pending Request',
      type: undefined,
    });
  });

  it('should return correct details for CHARGE transaction with EXPIRED status', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.CHARGE,
      TRANSACTION_STATUS.EXPIRED,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.expiredTransaction,
      iconName: ICONS.CLOSE,
      iconImage: receivedIcon,
      title: 'Request Expired',
      type: undefined,
    });
  });

  it('should return correct details for BTS_TOP_UP transaction with PENDING status', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.BTS_TOP_UP,
      TRANSACTION_STATUS.PENDING,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.pendingTransaction,
      iconName: ICONS.LOADER,
      iconImage: receivedIcon,
      title: 'Bitstamp Transfer',
      type: undefined,
    });
  });

  it('should return correct details for SYSTEM transaction', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.SYSTEM,
      TRANSACTION_STATUS.COMPLETED,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.initialBalanceTransaction,
      iconName: ICONS.ARROW_DOWN,
      iconImage: receivedIcon,
      title: 'ZEBEDEE paid you',
      type: undefined,
    });
  });

  it('should return correct details for EXTERNAL_CHARGE transaction', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.EXTERNAL_CHARGE,
      TRANSACTION_STATUS.COMPLETED,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.initialBalanceTransaction,
      iconName: ICONS.ARROW_DOWN,
      iconImage: receivedIcon,
      title: 'External Payment',
      type: undefined,
    });
  });

  it('should return correct details for LINKED_ACCOUNT_PAYMENT transaction', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.LINKED_ACCOUNT_PAYMENT,
      TRANSACTION_STATUS.COMPLETED,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.paymentTransaction,
      iconName: ICONS.CHECK_CIRCLE,
      iconImage: sentIcon,
      title: 'Withdraw',
      type: 'Linked Account Payment',
    });
  });

  it('should return correct details for MOONPAY_TOPUP transaction', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.MOONPAY_TOPUP,
      TRANSACTION_STATUS.COMPLETED,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.initialBalanceTransaction,
      iconName: ICONS.ARROW_DOWN,
      iconImage: receivedIcon,
      title: 'MoonPay Top-Up',
      type: undefined,
    });
  });

  it('should return correct details for BANXA_BUY transaction with PENDING status', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.BANXA_BUY,
      TRANSACTION_STATUS.PENDING,
      theme
    );
    expect(result).toEqual({
      bgColor: theme.colors.pendingTransaction,
      iconName: ICONS.LOADER,
      iconImage: pendingIcon,
      title: 'Buy Bitcoin',
      type: undefined,
    });
  });

  it('should return correct details for default case', () => {
    const result: TransactionDetailsType = getListItemDetails('UNKNOWN_TYPE', TRANSACTION_STATUS.PENDING, theme);
    expect(result).toEqual({
      bgColor: theme.colors.loadingTransaction,
      iconName: ICONS.LOADER,
      iconImage: undefined,
      title: 'Pending Transaction',
      type: undefined,
    });
  });

  it('should return correct details for CREDIT flow', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.PEER_PAYMENT,
      TRANSACTION_STATUS.COMPLETED,
      theme,
      TRANSACTION_FLOWS.CREDIT
    );
    expect(result).toEqual({
      bgColor: theme.colors.paymentTransaction,
      iconName: ICONS.CHECK_CIRCLE,
      iconImage: receivedIcon,
      title: 'Payment Received',
      type: undefined,
    });
  });

  it('should return correct details for DEBIT flow', () => {
    const result: TransactionDetailsType = getListItemDetails(
      TRANSACTION_TYPES.PAYMENT,
      TRANSACTION_STATUS.COMPLETED,
      theme,
      TRANSACTION_FLOWS.DEBIT
    );
    expect(result).toEqual({
      bgColor: theme.colors.paymentTransaction,
      iconName: ICONS.CHECK_CIRCLE,
      iconImage: sentIcon,
      title: 'Payment Sent',
      type: undefined,
    });
  });
});
