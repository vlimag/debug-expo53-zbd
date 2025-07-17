// @ts-nocheck
import { join } from 'path';

// TODO: Encapsulate shared configuration when
// setting up new configurations
export const config: WebdriverIO.Config = {
  // Tests to run
  specs: [__dirname + '/../test/**/zbd-android.spec.ts'],

  services: [
    [
      'appium',
      {
        command: 'appium',
        port: 4723,
      },
    ],
  ],

  beforeSession: async function () {
    const { execSync } = require('child_process');
    const packageName = 'io.zebedee.qa.wallet';

    // Manually grant permissions
    execSync(`adb shell pm grant ${packageName} android.permission.POST_NOTIFICATIONS`);
  },

  capabilities: [
    {
      // The defaults you need to have in your config
      platformName: 'Android',
      // For W3C the appium capabilities need to have an extension prefix
      // http://appium.io/docs/en/writing-running-appium/caps/
      // This is `appium:` for all Appium Capabilities which can be found here
      // We can use `adb devices -l` to get the device name and uuid
      'appium:deviceName': 'moto_g34_5G',
      'appium:platformVersion': '14.0',
      'appium:udid': 'ZF524Q6NZC',
      'appium:orientation': 'PORTRAIT',
      'appium:automationName': 'UiAutomator2',
      'appium:app': join(__dirname, '../', '../android/app/build/outputs/apk/qa/debug/app-qa-debug.apk'),
      // 'appium:app': join(__dirname, '../', '../android/app/build/outputs/apk/qa/release/app-qa-release.apk'),
      'appium:appWaitActivity': 'io.zebedee.wallet.MainActivity',
      // Read the reset strategies very well, they differ per platform, see
      // http://appium.io/docs/en/writing-running-appium/other/reset-strategies/
      'appium:noReset': true,
      'appium:newCommandTimeout': 240,
      'appium:chromedriverAutodownload': true,
      'appium:autoGrantPermissions': true,
      'appium:autoAcceptAlerts': true,
    },
  ],

  // Configuration
  logLevel: 'debug',
  bail: 0,
  baseUrl: 'http://localhost',
  waitforTimeout: 20000,
  connectionRetryTimeout: 180000,
  connectionRetryCount: 2,
  maxInstances: 1,
  framework: 'mocha',
  reporters: [
    'spec',
    [
      'json',
      {
        outputDir: './reports/json-results/',
        outputFileFormat: function (opts) {
          return `wdio-${opts.cid}-report.json`;
        },
      },
    ],
  ],
  specReporter: {
    showSpecTiming: true,
    showStack: true,
  },
  mochaOpts: {
    ui: 'bdd',
    timeout: 180000,
  },
};
