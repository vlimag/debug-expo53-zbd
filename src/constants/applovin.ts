export const APPLOVIN_PAYOUTS_PER_DAY = 10;
export const APPLOVIN_PAYOUTS_PER_DAY_PER_IP = 20;

export const APPLOVIN_PLACEMENTS = {
  FREEZAP_PLACEMENT: 'FREEZAP_PLACEMENT',
  DAILY_POLL: 'DAILY_POLL',
};

export const AdLoadState = {
  notLoaded: 'NOT_LOADED',
  loading: 'LOADING',
  loaded: 'LOADED',
};

export const APPLOVIN_PAYOUT_TYPES = {
  FREE_ZAP_SPLITTED: 'FREE_ZAP_SPLITTED',
  FREE_ZAP: 'FREE_ZAP',
  GAMERTAG_PAYOUT: 'GAMERTAG_PAYOUT',
};

export const APPLOVING_CACHING_MINUTES = 240; // 4 hours

export enum AppLovinAdType {
  Interstitial = 'interstitial',
  Reward = 'reward',
  Mrec = 'mrec',
}

export const applovinAdUnits = {
  [AppLovinAdType.Reward]: {
    prod: { android: '9a8361a424258528', ios: 'beb3927730cac467' },
    preview: { android: '059ff5ecf1422682', ios: '6e7f282d6f2b8a01' },
    qa: { android: 'fd9a1d36e8e6ad95', ios: 'bd8e3b47e542fb4e' },
    dev: { android: '89316b39cf79f651', ios: 'bd010d203c07bdae' },
  },
  [AppLovinAdType.Mrec]: {
    prod: { android: '55e77b02564bbfc2', ios: 'f1529db1d447c5a9' },
    preview: { android: '0e4990897b3df50f', ios: '92a744c5f4ff2aeb' },
    qa: { android: '36512d9bf528fcff', ios: '9374c6a82747f000' },
    dev: { android: 'b0268b490d5bec19', ios: '3b2dd2cc8328541a' },
  },
  [AppLovinAdType.Interstitial]: {
    prod: { android: '2875f7f18175760e', ios: 'e9b14935fc726834' },
    preview: { android: '362d474e3f781789', ios: 'd78f40560e7b991c' },
    qa: { android: 'b93333c6331893a1', ios: '195b055197fa662e' },
    dev: { android: 'a53dceb3d338ffb6', ios: 'd5a75ebbc60777c3' },
  },
};
