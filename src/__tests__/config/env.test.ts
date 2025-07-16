const prodBundle = 'io.zebedee.wallet';
const qaBundle = 'io.zebedee.qa.wallet';
const previewBundle = 'io.zebedee.preview.wallet';
const devBundle = 'io.zebedee.dev.wallet';

describe('env.ts tests', () => {
  afterEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  test('returns PROD (ZBD_ENV.API) if bundleId === PROD_APP_BUNDLE_ID', () => {
    jest.doMock('react-native-device-info', () => ({
      getBundleId: jest.fn(() => prodBundle),
    }));

    jest.doMock('../../constants/appsflyer', () => ({
      PROD_APP_BUNDLE_ID: prodBundle,
    }));

    const env = require('../../config/env');

    expect(env.handleProdEnv()).toBe('api');
    expect(env.prodEnv).toBe('api');
  });

  test('returns ZBD_ENV.API if bundleId includes "preview" (isPreviewApp)', () => {
    jest.doMock('react-native-device-info', () => ({
      getBundleId: jest.fn(() => previewBundle),
    }));
    jest.doMock('../../constants/appsflyer', () => ({
      PROD_APP_BUNDLE_ID: prodBundle,
    }));

    const env = require('../../config/env');
    expect(env.handleProdEnv()).toBe(env.ZBD_ENV.API);
    expect(env.prodEnv).toBe(env.ZBD_ENV.API);
  });

  test('returns ZBD_ENV.VOLTORB if bundleId includes "qa" (isQaApp)', () => {
    jest.doMock('react-native-device-info', () => ({
      getBundleId: jest.fn(() => qaBundle),
    }));
    jest.doMock('../../constants/appsflyer', () => ({
      PROD_APP_BUNDLE_ID: prodBundle,
    }));

    const env = require('../../config/env');
    expect(env.handleProdEnv()).toBe(env.ZBD_ENV.VOLTORB);
    expect(env.prodEnv).toBe(env.ZBD_ENV.VOLTORB);
  });

  test('returns ZBD_ENV.X1 otherwise (e.g. a dev bundleId)', () => {
    jest.doMock('react-native-device-info', () => ({
      getBundleId: jest.fn(() => devBundle),
    }));
    jest.doMock('../../constants/appsflyer', () => ({
      PROD_APP_BUNDLE_ID: prodBundle,
    }));

    const env = require('../../config/env');
    expect(env.handleProdEnv()).toBe(env.ZBD_ENV.X1);
    expect(env.prodEnv).toBe(env.ZBD_ENV.X1);
  });

  test('handleMagnetoApi returns the correct URLs', () => {
    jest.doMock('react-native-device-info', () => ({
      getBundleId: jest.fn(() => 'irrelevant'),
    }));
    jest.doMock('../../constants/appsflyer', () => ({
      PROD_APP_BUNDLE_ID: prodBundle,
    }));

    const env = require('../../config/env');

    expect(env.handleMagnetoApi({ env: env.ZBD_ENV.API })).toBe('https://magneto-zbd.vercel.app/api');
    expect(env.handleMagnetoApi({ env: env.ZBD_ENV.VOLTORB })).toBe('https://voltorb.zbd.so/api');
    expect(env.handleMagnetoApi({ env: env.ZBD_ENV.X1 })).toBe('https://x1.zbd.so/api');
    expect(env.handleMagnetoApi({ env: env.ZBD_ENV.X2 })).toBe('https://x2.zbd.so/api');
    expect(env.handleMagnetoApi({ env: 'unrecognized' })).toBe('https://magneto-zbd.vercel.app/api');
  });
});
