import { createSelector } from 'reselect';

// Constants
import { WALLET_STATE_CONFIG_MAP, WALLET_STATE } from '../constants/compliance';

export const selectWallet = (state) => state.wallet;

export const selectPreferredCurrencyBalance = (state) => state.wallet.data.preferredCurrencyBalance;

export const selectPreferredCurrencyISOCode = (state) => state.wallet.data.preferredCurrencyISOCode;

export const selectWalletUsdToCurrencyRate = (state) => state.wallet.data.usdToCurrencyRate;

export const selectWalletBalance = createSelector(selectWallet, (wallet) => wallet.data.balance);

export const selectIsFetchingWallet = createSelector(selectWallet, (wallet) => wallet.isFetching);

export const selectWalletStatus = createSelector(selectWallet, (wallet) => wallet.data.status);

export const selectWalletStateConfig = createSelector(
  selectWalletStatus,
  (userClass) => WALLET_STATE_CONFIG_MAP[userClass] ?? WALLET_STATE_CONFIG_MAP[WALLET_STATE.ACTIVE]
);

export const selectWalletBalanceLimitClose = (state) => {
  const balance = state.wallet.data.balance;
  const systemMaxBalance = state.wallet.data.systemMaxBalance;
  const threshold = systemMaxBalance * 0.9;

  return balance >= threshold;
};
