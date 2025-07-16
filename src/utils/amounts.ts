import BigNumber from 'bignumber.js';
import numeral from 'numeral';

// Store
import { store } from '../store';

// Utils
import { numberWithCommas } from './number';

// Selectors
import { selectWalletUsdToCurrencyRate } from '../selectors/wallet';
import { selectFiatBTCUSD } from '../selectors/fiat';

// @ts-ignore
BigNumber.prototype.round = function () {
  return this.integerValue(BigNumber.ROUND_HALF_CEIL);
};

export const msatsToFiat = (fiatValue: number, amount: number | string, currencySymbol: string) => {
  const bn = new BigNumber(amount);
  const value = bn
    .dividedBy(100000000000) // 100,000,000,000 millisatoshis per Bitcoin
    .multipliedBy(fiatValue)
    .toString();
  if (value.startsWith('0.000')) return numeral(value).format('0,0.0000');
  if (value.startsWith('0.00')) return numeral(value).format('0,0.000');
  return currencySymbol + numeral(value).format('0,0.00');
};

export const satsToFiat = (price: number, amount: number | string, raw: boolean = false) => {
  const bn = new BigNumber(amount);
  const value = bn
    .dividedBy(100000000) // 100,000,000 satoshis per Bitcoin
    .multipliedBy(price)
    .toString();
  if (raw) return value;
  return numeral(value).format('$0,0.00');
};

export const satsToFiatRound = ({
  price,
  amount,
  format = '$0,0.00',
  roundLevel = 1,
  shiftSize = 5,
  shiftDirection,
  raw = false,
}: {
  price: number | string;
  amount: string | number;
  format?: string;
  roundLevel?: number;
  shiftSize?: number;
  shiftDirection?: 'downward' | 'upward';
  raw?: boolean;
}) => {
  const bnRaw = new BigNumber(amount);
  const priceNum = Number(price);

  const rawValue = bnRaw
    .dividedBy(1e8) // 100,000,000 satoshis per Bitcoin
    .multipliedBy(priceNum)
    .toNumber();

  let bn;

  switch (shiftDirection) {
    case 'downward': {
      bn = new BigNumber(rawValue - shiftSize);
      break;
    }
    case 'upward': {
      bn = new BigNumber(rawValue + shiftSize);
      break;
    }
    default: {
      bn = new BigNumber(rawValue);
    }
  }
  const roundNumber = roundLevel >= 1 ? 10 ** roundLevel : 1;
  const value = bn.dividedBy(roundNumber).round().multipliedBy(roundNumber).toString(10);
  if (raw) return value;
  return numeral(value).format(format);
};

export const fiatToSatoshis = (price: number, amount: number | string, raw: boolean = false) => {
  const bn = new BigNumber(amount);
  const value = bn
    .dividedBy(price)
    .multipliedBy(100000000) // 100,000,000 satoshis per Bitcoin
    .toString();
  if (raw) return value;
  return numeral(value).format('0,0');
};

export const fiatToMsatoshisRaw = (price: number, amount: number | string) => {
  const bn = new BigNumber(amount);
  return bn
    .dividedBy(price)
    .multipliedBy(100000000000) // 100,000,000,000 millisatoshis per Bitcoin
    .decimalPlaces(0, 0)
    .toString();
};

export const satToMsat = (amount: number | string) => {
  const sats = new BigNumber(amount);
  const msats = sats.multipliedBy(1000).toString();
  return msats;
};

export const msatToSat = (amount: number | string) => {
  const msats = new BigNumber(amount);
  const sats = msats.dividedBy(1000).toString();
  return sats;
};

export const formatMsatToSat = (amount: number | string) => {
  const millisats = new BigNumber(amount);
  const sats = millisats.dividedBy(1000).toString();
  const formattedValue = numeral(sats).format('0,0');
  return formattedValue;
};

export const formatSatStringToMSat = (amount: string | undefined) => {
  const millisats = new BigNumber(amount?.split(',').join(''));
  return millisats.multipliedBy(1000);
};

export const formatSats = (amount: string) => {
  return numeral(amount).format('0,0');
};

export const formatFiat = (amount: number | string) => {
  return numeral(amount).format('$0,0.00');
};

export const formatRawFiat = (value: number) => {
  if (!value) return 0;
  const number = value.toFixed(value > 0.001 && value < 0.01 ? 3 : 2);
  return numberWithCommas(number.toString());
};

export const formatFiatNoDecimals = (amount: number | string) => {
  const formattedValue = numeral(amount).format('$0,0');
  return formattedValue;
};

export const formatCommasOnly = (num: string | BigNumber | number) => numeral(num).format('0,0');

export const btcToSat = (amount: number | string | BigNumber) => {
  const btc = new BigNumber(amount);
  const sats = btc.multipliedBy(1e8).toFixed(0);
  return sats;
};

export const btcToMsat = (amount: number | string) => {
  const btc = new BigNumber(amount);
  const sats = btc
    .multipliedBy(100000000000) // 100,000,000,000 msatoshis per Bitcoin
    .toString();
  return sats;
};

export const satToBTC = ({ amount }: { amount: number | string | BigNumber }): BigNumber => {
  const sats = new BigNumber(amount);
  const btc = sats.dividedBy(1e8); // 100,000,000 satoshis per Bitcoin
  return btc;
};

export const formatBTC = ({ amount }: { amount: number | string | BigNumber }) => {
  const btc = new BigNumber(amount);

  if (btc.isZero()) return '0';

  if (btc.abs().isGreaterThanOrEqualTo(1)) {
    // For values >= 1 BTC, show up to 8 decimal places and trim trailing zeros
    return btc.toFormat(8).replace(/\.?0+$/, '');
  }
  // For values < 1 BTC, calculate necessary decimal places
  const decimalPlaces = Math.min(20, Math.abs(btc.e) + 2); // Adjust max decimals as needed
  return btc.toFormat(decimalPlaces).replace(/\.?0+$/, '');
};

export const formatShorthandLargeNum = (n: number) => {
  if (n < 1e3) {
    return n;
  }

  if (n >= 1e3 && n < 1e6) {
    return `${+(n / 1e3).toFixed(2)}K`;
  }

  if (n >= 1e6 && n < 1e9) {
    return `${+(n / 1e6).toFixed(2)}M`;
  }

  if (n >= 1e9 && n < 1e12) {
    return `${+(n / 1e9).toFixed(2)}B`;
  }

  if (n >= 1e12) {
    return `${+(n / 1e12).toFixed(2)}T`;
  }
};

export const btcToMostAppropriate = (amount: number | string) => {
  // If value is higher than 1BTC, show BTC values otherwise
  // show satoshis values
  const btc = new BigNumber(amount);

  if (btc.isGreaterThan(1)) {
    const formattedBtcVal = btc.toFormat(4);
    return `₿ ${formattedBtcVal}`;
  }

  const sats = btcToSat(amount);
  // if has more than 6 characters (max of 999,999 sats)
  const moreThanOneMillionSats = sats.toString().length > 8;
  if (!moreThanOneMillionSats) `${formatCommasOnly(sats)}`;
  const satsNum = new BigNumber(sats).toNumber();
  const formattedSats = formatShorthandLargeNum(satsNum);
  return `${formattedSats}`;
};
// returning 1% plus 1 sat
export const getLnAddressSatsFee = (amount: string) => parseInt(amount, 10) * 0.01 + 1;

export const findToFixedValue = (value: string) => {
  let index;
  const digits = String(value).split('.')?.[1]?.split(''); // Turning into array of chars

  if (digits) index = digits.findIndex((digit) => digit !== '0');
  return index ? (index < 1 ? 2 : parseInt(index) + 1) : 2;
};

export const getCurrencySymbol = ({ code }: { code: string }) => {
  const auxCode = code || 'USD';
  const { settings } = store.getState();
  const { currencies } = settings;

  const codeSymbol = Array.isArray(currencies)
    ? currencies?.find((currency) => currency.code === auxCode)?.symbol
    : '$';
  return codeSymbol || '$';
};

export const formatFiatValueToCurrency = (amount, code) => {
  // Hermes on android messes with the symbol code
  const auxCode = code || 'USD';

  if (amount || amount === 0) {
    const codeSymbol = getCurrencySymbol({ code });
    const toFixedValue = findToFixedValue(amount);
    return `${codeSymbol || '$'}${
      // @ts-ignore
      parseFloat(amount).toFixed(toFixedValue).toLocaleString('en-US', {
        style: 'currency',
        currency: auxCode,
      }) ?? ''
    }`;
  }

  return '---';
};

export const calculateSatsPerFiatUnit = (balanceSats, balanceFiat) => {
  // Remove any commas from the input strings
  const satsString = String(balanceSats).replace(/,/g, '');
  const fiatString = String(balanceFiat).replace(/,/g, '');

  const sats = Number(satsString);
  const fiat = Number(fiatString);

  if (!sats || !fiat || Number.isNaN(sats) || Number.isNaN(fiat) || fiat === 0) {
    return 0; // Handle invalid values or division by zero
  }

  const satsPerFiatUnit = sats / fiat;

  // Optionally, round the result
  return Math.round(satsPerFiatUnit);
};

export const satsPerFiatUnit = () => {
  const btcPrice = selectFiatBTCUSD(store.getState()); // BTC price in USD
  const usdToCurrencyRate = selectWalletUsdToCurrencyRate(store.getState()); // USD to preferred currency rate

  if (!btcPrice || !usdToCurrencyRate || btcPrice <= 0 || usdToCurrencyRate <= 0) {
    // wrong values
    return 0;
  }

  const satsPerUnit = 100_000_000 / (btcPrice * usdToCurrencyRate);
  return satsPerUnit;
};

export const convertUSDToCurrency = ({ amount }: { amount: number }) => {
  // we gotta remove any $ and convert to number
  const formattedAmount = Number(amount.toString().replace('$', ''));
  const rate = selectWalletUsdToCurrencyRate(store.getState());
  return formattedAmount * rate;
};

export const getCurrencyFromUSD = ({ amount, code }: { amount: number; code: string }) => {
  return `${getCurrencySymbol({ code })}${formatRawFiat(convertUSDToCurrency({ amount }))}`;
};
