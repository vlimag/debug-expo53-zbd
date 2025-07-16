export type BitstampUserQuotasType = {
  daily: string;
  weekly: string;
  monthly: string;
};

export type BitstampUserType = {
  id: string;
  fullName: string;
  email: string;
  availableQuotas: BitstampUserQuotasType;
  btcAvailable: string;
};

export type BitstampTopUpParamsType = {
  walletId: string;
  userId: string;
  amount: number;
};

export type BitstampRootType = {
  isFetching: boolean;
  error: Record<string, any> | null | undefined;
  user: BitstampUserType | null | undefined;
};
