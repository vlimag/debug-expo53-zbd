export type FiatRootType = {
  isFetching: boolean;
  error: Record<string, any>;
  data: {
    price: string;
    timestamp: string;
  };
};

export type FetchBTCUSDFiatType = {};
