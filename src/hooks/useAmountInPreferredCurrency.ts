/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import { useSelector } from 'react-redux';
import { useMemo } from 'react';

// Selectors
import { selectPreferredCurrencyISOCode, selectWalletUsdToCurrencyRate } from '../selectors/wallet';
import { selectFiatBTCUSD } from '../selectors/fiat';

export const useAmountInPreferredCurrency = ({ amountSats }: { amountSats: number }) => {
  const preferredCurrencyISOCode = useSelector(selectPreferredCurrencyISOCode);
  const usdToCurrencyRate = useSelector(selectWalletUsdToCurrencyRate);
  const btcPrice = useSelector(selectFiatBTCUSD);

  const amountInPreferredCurrency = useMemo(() => {
    const msatsToBtc = amountSats / 100_000_000;
    const btcToUsd = msatsToBtc * btcPrice;
    return btcToUsd * usdToCurrencyRate;
  }, [btcPrice, usdToCurrencyRate, amountSats]);

  return {
    symbolInPreferredCurrency: preferredCurrencyISOCode,
    amountInPreferredCurrency,
  };
};
