// Base response types matching actual API structure
export type BaseResponse<T> = {
  success: boolean;
  data: T;
  message: string;
};

// Standard response with nested data structure (response.data.data)
export type StandardResponse<T> = BaseResponse<{
  data: T;
  token?: string;
}>;

// Flexible response for destructuring patterns
export type FlexibleResponse<T> = {
  data: T & Record<string, any>;
  [key: string]: any;
};

// Currency conversion response structure
export type CurrencyConversionResponse = {
  preferredCurrencyAmount: number;
  preferredCurrencyISOCode: string;
  msatsAmount: string;
};

// IP address response structure
export type IpAddressResponse = {
  ip: string;
  country?: string;
  city?: string;
  timezone?: string;
};

// Birthday response structure
export type BirthdayResponse = {
  dateOfBirth?: {
    value: string;
  };
};

// Wallet limits response structure
export type WalletLimitsResponse = {
  remainingAmountLimits: {
    daily: number;
    weekly: number;
    monthly: number;
    maxBalance: number;
  };
};

// Username availability response structure
export type UsernameAvailabilityResponse = {
  available: boolean;
  username: string;
  suggestions?: string[];
};

// Static charge response structure
export type StaticChargeResponse = {
  id: string;
  amount: string;
  description: string;
  publicStaticCharge: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
};

// Currency data structure based on actual usage
export type CurrencyResponse = {
  id: string;
  code: string;
  name: string;
  symbol: string;
  flagUrl: string;
  rate: string;
  isDefault: boolean;
};

export type CashOutOptionsResponse = {
  title: string;
  subtitle: string;
  image: string;
  type: string;
  partner_lightning_address?: string;
  partner_platform_identifier?: string;
  bitrefill_url?: string;
};
