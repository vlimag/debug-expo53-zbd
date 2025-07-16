export enum CustomOfferStatuses {
  Completed = 'completed',
  Bonus = 'bonus',
  Started = 'started',
  Hide = 'hide',
}

export enum CustomOfferPlacements {
  BuyBitcoin = 'buy_bitcoin',
  CashOut = 'cash_out',
  HomeBitcoinZone = 'home_bitcoin_zone',
}

export enum CustomOfferTrackingPlatforms {
  Everflow = 'everflow',
  PerformCB = 'performcb',
}

export interface NetRevenueType {
  conversion_value: number;
  conversion_count: number;
  conversion_new_max_date: string;
  conversion_new_min_date: string;
  conversion_sent_max_date: string;
}

export type CustomOffersType = {
  amount_sats: number;
  banner_url: string;
  bonus_amount_sats: number;
  bonus_banner_url: string | null;
  created_at: string;
  show_pop_up?: boolean;
  disclaimer_text: string;
  display_order: number;
  bonus_multiplier: number;
  icon_url: string;
  id: string;
  is_active: boolean;
  offer_url: string;
  placement: string;
  subtitle: string;
  title: string;
  tracking_platform: string;
  updated_at: string;
  status: CustomOfferStatuses;
};

type BtcSingleDataPoint = {
  snapped_at: string;
  price: number;
};

export type BtcChartDataType = {
  data: {
    '1D': BtcSingleDataPoint[];
    '1M': BtcSingleDataPoint[];
    '1Y': BtcSingleDataPoint[];
    '1W': BtcSingleDataPoint[];
    ALL: BtcSingleDataPoint[];
  };
};

export type UseLaunchDataReturnType = {
  adgateData: {
    data: {
      instantPayment: {
        shouldShow: boolean;
        isActive: boolean;
      } | null;
    };
  };
  btcChartData: BtcChartDataType;
  customOffers: { data: CustomOffersType[] };
  updateCustomOffer: ({ id }) => void;
  isFetching: boolean;
  isLoading: boolean;
  isError: boolean | unknown;
};

export type UseLaunchDataNoAuthReturnType = {
  shouldBlockAppVersion: boolean;
  maintenanceBannerUnleash: boolean;
  maintenanceBanner: boolean;
  fullMaintenance: boolean;
  isFetching: boolean;
  isLoading: boolean;
  isError: boolean | unknown;
};

export interface LaunchDataNoAuthResponseType {
  success: boolean;
  data: {
    maintenanceMode: {
      data: { maintenance_banner: boolean; full_maintenance: boolean };
    };
    bannedVersions: {
      data: { appVersion: string }[];
    };
  };
  message: string;
}
