const TapSdkAdapter = {
  initializeSdk: jest.fn(),
  showContentForPlacement: jest.fn(),
  sendUserAttributes: jest.fn(),
  setUniqueUserIdentifier: jest.fn(),
  canShowContentForPlacement: jest.fn().mockResolvedValue(true),
};

const TapSdkUI = jest.fn(() => null);

const TapUserAttributes = {};
const PlacementCustomParamsProps = {};

export { TapSdkAdapter, TapSdkUI, TapUserAttributes, PlacementCustomParamsProps };
