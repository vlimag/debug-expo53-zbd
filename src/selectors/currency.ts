import { createSelector } from 'reselect';

// Constants
import { USD, EUR, CURRENCY_SYMBOLS } from '../constants/fiat';
import { WALLET_STATE } from '../constants/compliance';

// Selectors
import { selectWalletStatus } from './wallet';

export const selectCurrencyCode = createSelector(
  (state) => state.settings,
  selectWalletStatus,
  (settings, userClass) => {
    if (userClass === WALLET_STATE.RESTRICTED_EU || userClass === WALLET_STATE.RESTRICTED_EU_KYC) return EUR;
    if (!settings?.settings || !Array.isArray(settings?.settings)) return USD;
    const currencies = settings?.currencies;
    const currencyId = settings?.settings?.filter((setting) => setting.id === 1)?.[0]?.value;
    const currency = currencies?.find((c) => c?.id === currencyId);
    return currency?.code || USD;
  }
);

export const selectCurrencySymbol = createSelector(
  (state) => state.settings,
  selectWalletStatus,
  (settings, userClass) => {
    if (userClass === WALLET_STATE.RESTRICTED_EU || userClass === WALLET_STATE.RESTRICTED_EU_KYC)
      return CURRENCY_SYMBOLS.EUR;
    if (!settings?.settings || !Array.isArray(settings?.settings)) {
      return CURRENCY_SYMBOLS.USD;
    }

    const currencies = settings?.currencies;

    if (!Array.isArray(currencies)) {
      return CURRENCY_SYMBOLS.USD;
    }

    const currencyId = settings?.settings?.filter((setting) => setting?.id === 1)?.[0]?.value;
    const currency = currencies?.find((c) => c?.id === currencyId);
    return currency?.symbol || CURRENCY_SYMBOLS.USD;
  }
);
