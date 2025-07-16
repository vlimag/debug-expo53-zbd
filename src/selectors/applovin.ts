// Constants
import { APPLOVIN_PAYOUTS_PER_DAY, APPLOVIN_PAYOUTS_PER_DAY_PER_IP } from '../constants/applovin';

export const selectApplovinCountryAllowed = (state) => state.applovin.countryAllowed;

export const selectApplovinFreeZapsEnabled = (state) =>
  state.applovin.payoutsToday < APPLOVIN_PAYOUTS_PER_DAY &&
  state.applovin.payoutsTodayToIp < APPLOVIN_PAYOUTS_PER_DAY_PER_IP;

export const selectApplovinCountry = (state) => state.applovin.appLovinCountry;

export const selectApplovinAllowanceIsFetching = (state) => state.applovin.allowanceIsFetching;

export const selectApplovinRewardsButtonEnabled = (state) =>
  state.applovin.countryAllowed &&
  state.applovin.payoutsToday < APPLOVIN_PAYOUTS_PER_DAY &&
  state.applovin.payoutsTodayToIp < APPLOVIN_PAYOUTS_PER_DAY_PER_IP;

export const selectApplovinPayoutAmount = (state) => state.applovin.payoutAmount;

export const selectApplovinLastFetchTimestamp = (state) => state.applovin.lastFetchTimestamp;
