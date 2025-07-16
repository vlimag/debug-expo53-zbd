import { CashoutType } from '../../constants/cash-out';

// TODO: improve this
export type InvoiceRootType = {
  isDecoding: boolean;
  isProbing: boolean;
  isFetching: boolean;
  isPaying: boolean;
  probe: Record<string, any>;
  decode: Record<string, any>;
  error: Record<string, any>;
};

export type HopType = {
  channel: string;
  channel_capacity: number;
  fee: number;
  fee_mtokens: string;
  forward: number;
  forward_mtokens: string;
  public_key: string;
  timeout: number;
};

export type InvoiceType = {
  amount: string;
  apikey?: string;
  callbackUrl?: string;
  createdAt: string;
  description?: string;
  entityId?: string;
  fee: string;
  id: string;
  internalId?: string;
  invoice: string;
  invoiceId: string;
  name?: string;
  preimage?: string;
  status: string;
  transactionId: string;
  unit: string;
  updatedAt: string;
  walletId: string;
};

export enum PaymentType {
  Lnurl = 'Lnurl',
  Bolt11 = 'Bolt11',
  GiftCard = 'GiftCard',
  CashOut = 'CashOut',
  PeerPayment = 'PeerPayment',
  LinkedLightningAddress = 'LinkedLightningAddress',
}

export type PayInvoiceParams = {
  amount?: string;
  comment?: string;
  description?: string;
  invoice: string;
  // type and cashOutOptions are user to track payments
  // in appsflyer and mixpanel events
  type?: PaymentType;
  cashoutOption?: CashoutType;
  LNURLData?: Record<string, any>;
  isLNURLPay?: boolean;
  disclosureIds?: number[];
};

export type CreateInvoiceParams = {
  amount: string;
  description: string;
  walletId: string;
  LNURLData?: Record<string, any>;
  isLNURLWithdrawal?: boolean;
  noNavigation?: boolean;
};

export type DecodedInvoiceType = {
  actualFee?: string;
  actualTxTotal?: string;
  amount: string;
  chainAddress?: string;
  cltvDelta: number;
  createdAt: string;
  description: string;
  descriptionHash?: string;
  destination: string;
  features: string;
  hops?: Array<HopType>;
  id: string;
  isLnRequestExpired: boolean;
  lnCreatedAt?: string;
  lnExpiresAt: string;
  lnId: string;
  lnRequest: string;
  lnSecret?: string;
  routes: string;
  safeFee?: string;
  status?: string;
  txTotal?: string;
  type: string;
  updatedAt?: string;
  walletId: string;
};

export type ProbeInvoiceParams = {
  destination: string;
  amount: string;
  invoice?: string;
  walletId?: string;
};

export type ProbeInvoiceType = {
  route: {
    confidence: number;
    fee: number;
    fee_mtokens: string;
    hops: Array<HopType>;
    messages: Array<string | Record<string, any>>;
    mtokens: string;
    safe_fee: number;
    safe_tokens: number;
    timeout: number;
    tokens: number;
  };
};
