export type TransactionType = {
  amount: string;
  apikey?: string;
  confirmedAt?: string;
  createdAt: string;
  description: string;
  entityId?: string;
  peerPaymentCounterpartyId?: string;
  fee?: string;
  flow: string;
  id: string;
  invoice?: string;
  invoiceExpiresAt?: string;
  staticChargeId?: string;
  invoiceId?: string;
  peerPaymentImage?: string;
  peerPaymentComment?: string;
  staticChargeComment?: string;
  created_at?: string;
  invoiceRequest?: string;
  status: string;
  totalAmount?: string;
  charge: {
    staticChargeData: {
      senderName: string;
    };
  };
  totalAmountUsd?: string;
  type: string;
  unit: string;
  updatedAt?: string;
  walletId?: string;
};

export type FetchTransactionDataType = {
  results: Array<TransactionType>;
  total: number;
  txTotal: number;
  currency?: string;
};
