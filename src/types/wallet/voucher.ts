import type { TransactionType } from './transaction';

export type VoucherType = {
  amount: string;
  code: string;
  createTransactionId: string;
  createdAt: string;
  description: string;
  id: string;
  single: {
    code: string;
  };
  redeemedAt?: string;
  redeemedById?: string;
  redeemedTransactionId?: string;
  revokedAt?: string;
  revokedById?: string;
  revokedTransactionId?: string;
  type: string;
  unit: string;
  updatedAt?: string;
  walletId: string;
};

export type CreateVoucherParams = {
  amount: string;
  description: string;
  walletId: string;
  userId: string;
};

export type CreatedVoucherDataType = VoucherType & {
  createTransaction: TransactionType;
};

export type RedeemVoucherParams = {
  code: string;
  walletId: string;
};

export type RevokeVoucherParams = {
  code: string;
  walletId: string;
  customAction?: () => void;
};
