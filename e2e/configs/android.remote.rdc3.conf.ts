import baseConfig from './base-config';

const config = {
  capabilities: [
    {
      'appium:autoGrantPermissions': true,
      'bstack:options': {
        deviceName: 'OnePlus 9',
        platformVersion: '11.0',
        platformName: 'android',
        buildName: `Build-3: ${process.env.GIT_COMMIT}`,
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
