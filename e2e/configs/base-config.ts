// baseConfig.js
const baseConfig = {
  user: process.env.BROWSERSTACK_USERNAME || '',
  key: process.env.BROWSERSTACK_ACCESS_KEY || '',

  hostname: 'hub.browserstack.com',

  services: [
    [
      'browserstack',
      {
        app: 'bs://9600161fbbdffeb30a3ebc497eeea7ac4d624c87',
      },
    ],
  ],

  commonCapabilities: {
    'bstack:options': {
      projectName: 'BrowserStack Samples',
      sessionName: 'BStack parallel webdriverio-appium',
      debug: true,
      networkLogs: true,
    },
  },

  maxInstances: 10,
  updateJob: false,
  specs: [__dirname + '/../test/**/zbd-android.spec.ts'],
  exclude: [],

  logLevel: 'info',
  coloredLogs: true,
  screenshotPath: './errorShots/',
  baseUrl: '',
  waitforTimeout: 10000,
  connectionRetryTimeout: 90000,
  connectionRetryCount: 3,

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

  framework: 'mocha',
  mochaOpts: {
    ui: 'bdd',
    timeout: 180000,
  },
};

export default baseConfig;
