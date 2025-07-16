import type { ErrorType } from '../error';
import type { ChargeType } from './charge';
import type { VoucherType } from './voucher';
import type { TransactionType } from './transaction';
import type { WithdrawalRequestType } from './withdrawal-request';
import type { InvoiceType } from './invoice';

export type WalletRootType = {
  isTransactionsFetching: boolean;
  isFetching: boolean;
  isFetchingLimits: boolean;
  error: ErrorType;
  data: Record<string, any>;
  limits: Record<string, any>;
};

export type WalletType = {
  balance: string;
  charges: Array<ChargeType>;
  createdAt: string;
  createdVouchers: Array<VoucherType>;
  id: string;
  name: string;
  payments: Array<InvoiceType>;
  redeemedVouchers: Array<VoucherType>;
  status: string | null | undefined;
  systemFeeRate: string;
  systemFeeType: string;
  systemMaxBalance: string;
  systemMaxCharge: string;
  systemMaxPayment: string;
  systemMaxWithdrawal: string;
  systemMinCharge: string;
  systemMinPayment: string;
  systemMinWithdrawal: string;
  transactions: Array<TransactionType>;
  txTotal?: number;
  type: string;
  updatedAt: string;
  userId: string;
  withdrawalRequests: Array<WithdrawalRequestType>;
};
