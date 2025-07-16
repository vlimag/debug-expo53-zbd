export const selectFiat = (state) => state.fiat;
export const selectFiatBTCUSD = (state) => state.fiat?.data?.price;
export const selectFiatIsFetching = (state) => state.fiat.isFetching;
