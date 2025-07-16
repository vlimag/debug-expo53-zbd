import BigNumber from 'bignumber.js';

// Utils
import { zebe } from '../utils/zebe';
import { formatFiatValueToCurrency } from '../utils/amounts';

// Api
import { getMsatsToCurrency, getCurrencyToMsats } from './api';

export const mSatsToCurrency = async (amount: number) => {
  const [err, result] = await zebe(getMsatsToCurrency(amount));

  if (result?.data?.data) {
    const { preferredCurrencyAmount, preferredCurrencyISOCode } = result.data.data;
    return formatFiatValueToCurrency(preferredCurrencyAmount, preferredCurrencyISOCode);
  }

  if (err) {
    console.log({
      err,
    });
  }

  return formatFiatValueToCurrency(0, 'USD');
};

export const mSatsToRawCurrency = async (amount: number) => {
  const [err, result] = await zebe(getMsatsToCurrency(amount));

  if (result?.data?.data) {
    return result.data.data.preferredCurrencyAmount;
  }

  if (err) {
    console.log({
      err,
    });
  }

  return null;
};

export const currencyToMsats = async (amount: number | string): Promise<number> => {
  const [err, result] = await zebe(getCurrencyToMsats(amount as number));

  if (result?.data?.data) {
    const { msatsAmount } = result.data.data;
    return Number(msatsAmount);
  }

  if (err) {
    console.log({
      err,
    });
  }

  return null;
};

export const currencyToSatsFast = ({ price, amount }: { price: number; amount: number | string }) => {
  const bn = new BigNumber(amount);

  return bn.dividedBy(price).multipliedBy(100000000).decimalPlaces(0, 0).toString(10);
};

export const mSatsToCurrencyWithCode = async (amount: number) => {
  const [err, result] = await zebe(getMsatsToCurrency(amount));

  if (result?.data?.data) {
    const { preferredCurrencyAmount, preferredCurrencyISOCode } = result.data.data;
    return {
      code: preferredCurrencyISOCode,
      conversion: formatFiatValueToCurrency(preferredCurrencyAmount, preferredCurrencyISOCode),
    };
  }

  if (err) {
    console.log({
      err,
    });
  }

  return {
    code: 'USD',
    conversion: formatFiatValueToCurrency(0, 'USD'),
  };
};

export const convertRandomSatsToFiat = (sats, fiatBalance, balance) => (balance ? (sats * fiatBalance) / balance : 0);
