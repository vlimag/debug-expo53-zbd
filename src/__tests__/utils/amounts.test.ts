// Store
import { store } from '../../store';

// Utils
import {
  msatsToFiat,
  satsToFiat,
  satsToFiatRound,
  fiatToSatoshis,
  fiatToMsatoshisRaw,
  satToMsat,
  msatToSat,
  formatMsatToSat,
  formatRawFiat,
  formatFiatNoDecimals,
  formatCommasOnly,
  btcToSat,
  btcToMsat,
  satToBTC,
  formatShorthandLargeNum,
  btcToMostAppropriate,
  getLnAddressSatsFee,
  findToFixedValue,
  formatFiatValueToCurrency,
} from '../../utils/amounts';

jest.mock('../../store');

describe('amounts utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('msatsToFiat', () => {
    expect(msatsToFiat(50000, 100000000000, '$')).toBe('$50,000.00');
  });

  it('satsToFiat', () => {
    expect(satsToFiat(50000, 100000000)).toBe('$50,000.00');
  });

  it('satsToFiatRound', () => {
    expect(satsToFiatRound({ price: 50000, amount: 100000000 })).toBe('$50,000.00');
  });

  it('fiatToSatoshis', () => {
    expect(fiatToSatoshis(50000, 50)).toBe('100,000');
  });

  it('fiatToMsatoshisRaw', () => {
    expect(fiatToMsatoshisRaw(50000, 50)).toBe('100000000');
  });

  it('satToMsat', () => {
    expect(satToMsat(100000000)).toBe('100000000000');
  });

  it('msatToSat', () => {
    expect(msatToSat(100000000000)).toBe('100000000');
  });

  it('formatMsatToSat', () => {
    expect(formatMsatToSat(100000000000)).toBe('100,000,000');
  });

  it('formatRawFiat', () => {
    expect(formatRawFiat(0.005)).toBe('0.005');
  });

  it('formatFiatNoDecimals', () => {
    expect(formatFiatNoDecimals(50000)).toBe('$50,000');
  });

  it('formatCommasOnly', () => {
    expect(formatCommasOnly(1000000)).toBe('1,000,000');
  });

  it('btcToSat', () => {
    expect(btcToSat(1)).toBe('100000000');
  });

  it('btcToMsat', () => {
    expect(btcToMsat(1)).toBe('100000000000');
  });

  it('satToBTC', () => {
    expect(satToBTC({ amount: 100000000 }).toString()).toBe('1');
  });

  it('formatShorthandLargeNum', () => {
    expect(formatShorthandLargeNum(1000)).toBe('1K');
  });

  it('btcToMostAppropriate', () => {
    expect(btcToMostAppropriate(1)).toBe('100M');
  });

  it('getLnAddressSatsFee', () => {
    expect(getLnAddressSatsFee('100')).toBe(2);
  });

  it('findToFixedValue', () => {
    expect(findToFixedValue('0.000123')).toBe(4);
  });

  it('formatFiatValueToCurrency', () => {
    (store.getState as jest.Mock).mockReturnValue({
      settings: {
        currencies: [{ code: 'USD', symbol: '$' }],
      },
    });
    expect(formatFiatValueToCurrency(50, 'USD')).toBe('$50.00');
  });
});
