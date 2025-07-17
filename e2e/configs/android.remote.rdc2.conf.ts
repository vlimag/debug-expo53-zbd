import baseConfig from './base-config';

const config = {
  capabilities: [
    {
      'appium:autoGrantPermissions': true,
      'bstack:options': {
        deviceName: 'Google Pixel 7 Pro',
        platformVersion: '13.0',
        platformName: 'android',
        buildName: `Build-2: ${process.env.GIT_COMMIT}`,
      },
    },
  ],
  ...baseConfig,
};

exports.config = config;

exports.config.capabilities.forEach((caps) => {
  Object.keys(config.commonCapabilities).forEach((key) => {
    if (key === 'bstack:options') {
      caps['bstack:options'] = {
        ...caps['bstack:options'],
        ...config.commonCapabilities['bstack:options'],
      };
    } else {
      caps[key] = config.commonCapabilities[key];
    }
  });
});
