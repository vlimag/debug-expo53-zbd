export const AdFormat = {
  MREC: 'MREC',
  BANNER: 'BANNER',
  INTERSTITIAL: 'INTERSTITIAL',
  REWARDED: 'REWARDED',
};

export const preloadNativeUIComponentAdView = jest.fn();
export const destroyNativeUIComponentAdView = jest.fn();

export default {
  setUserId: jest.fn(),
  isRewardedAdReady: jest.fn(),
  loadRewardedAd: jest.fn(),
  isInitialized: jest.fn(),
  initialize: jest.fn(),
  addRewardedAdLoadedEventListener: jest.fn(),
  showRewardedAd: jest.fn(),
  addRewardedAdDisplayedEventListener: jest.fn(),
  addRewardedAdLoadFailedEventListener: jest.fn(),
  addRewardedAdFailedToDisplayEventListener: jest.fn(),
  addRewardedAdHiddenEventListener: jest.fn(),
  addRewardedAdReceivedRewardEventListener: jest.fn(),
  preloadNativeUIComponentAdView,
  destroyNativeUIComponentAdView,
  AdFormat,
};
