import baseConfig from './base-config';

const config = {
  capabilities: [
    {
      'appium:autoGrantPermissions': true,
      'bstack:options': {
        deviceName: 'Samsung Galaxy S22 Ultra',
        platformVersion: '12.0',
        platformName: 'android',
        buildName: `Build-1: ${process.env.GIT_COMMIT}`,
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
