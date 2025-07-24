/* eslint-env jest */

import 'react-native-gesture-handler/jestSetup';
import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';
import mockSafeAreaContext from 'react-native-safe-area-context/jest/mock';
import MockAdapter from 'axios-mock-adapter';
import { NativeModules, View } from 'react-native';
import axios from 'axios';
import * as ReactQuery from 'react-query';
import React from 'react';
import * as DynamicLinks from './src/utils/dynamic-links';
import * as OAuth2 from './src/utils/oauth2';

require('@shopify/flash-list/jestSetup');

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    setItem: jest.fn(() => Promise.resolve()),
    getItem: jest.fn(() => Promise.resolve(null)),
    removeItem: jest.fn(() => Promise.resolve()),
    clear: jest.fn(() => Promise.resolve()),
    getAllKeys: jest.fn(() => Promise.resolve([])),
    multiGet: jest.fn(() => Promise.resolve([])),
    multiSet: jest.fn(() => Promise.resolve()),
    multiRemove: jest.fn(() => Promise.resolve()),
  },
}));

jest.mock('@logrocket/react-native', () => ({
  __esModule: true,
  default: {
    init: jest.fn(),
    identify: jest.fn(),
    track: jest.fn(),
    captureException: jest.fn(),
    captureMessage: jest.fn(),
    setUserProperties: jest.fn(),
    setUser: jest.fn(),
    clearUser: jest.fn(),
    getSessionURL: jest.fn(),
    showFeedbackButton: jest.fn(),
    hideFeedbackButton: jest.fn(),
    showFeedbackForm: jest.fn(),
    hideFeedbackForm: jest.fn(),
    showFeedbackButtonWithOptions: jest.fn(),
    showFeedbackFormWithOptions: jest.fn(),
    showFeedbackButtonWithCustomForm: jest.fn(),
    showFeedbackFormWithCustomForm: jest.fn(),
    showFeedbackButtonWithCustomFormAndOptions: jest.fn(),
    showFeedbackFormWithCustomFormAndOptions: jest.fn(),
  },
}));

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  Reanimated.addWhitelistedNativeProps = () => {};
  Reanimated.nativeProps = {};

  return {
    ...Reanimated,
    FadeInDown: { delay: jest.fn() },
    default: {
      ...Reanimated.default,
      useSharedValue: jest.fn,
      useAnimatedStyle: jest.fn,
      withTiming: jest.fn,
      withSpring: jest.fn,
      withDelay: jest.fn,
      withSequence: jest.fn,
      withRepeat: jest.fn,
      cancelAnimation: jest.fn,
      interpolate: jest.fn,
      useAnimatedGestureHandler: jest.fn,
      View: 'View',
    },
  };
});

jest.mock('mychips-react-sdk', () => {
  const mockReact = require('react');
  const mockRN = require('react-native');
  return {
    __esModule: true,
    MCOfferwallSDK: {
      initialize: jest.fn(),
      showOfferwall: jest.fn(),
    },
    MCOfferwallView: mockReact.createElement.bind(null, mockRN.View),
  };
});

jest.mock('@tyrads.com/tyrads-sdk', () => ({
  __esModule: true,
  default: {
    initialize: jest.fn(),
    getTopOffers: jest.fn(),
    showOfferwall: jest.fn(),
    getOfferwallUrl: jest.fn(),
  },
}));

jest.mock('@shopify/flash-list', () => {
  const mockReact = require('react');
  const mockRN = require('react-native');

  return {
    FlashList: ({ data, renderItem, keyExtractor }) => {
      return mockReact.createElement(
        mockRN.View,
        { testID: 'mock-flash-list' },
        data.map((item, index) =>
          mockReact.createElement(
            mockRN.View,
            {
              key: keyExtractor ? keyExtractor(item, index) : index,
              testID: 'flash-list-item',
            },
            renderItem({ item, index })
          )
        )
      );
    },
  };
});

// this allows tests to pass without randomly failing with an "Unauthorised" error
// eslint-disable-next-line no-new
new MockAdapter(axios, { delayResponse: 60000 });
// eslint-disable-next-line no-underscore-dangle
global.__reanimatedWorkletInit = jest.fn();
global.isJest = true;

Object.assign(global, { WebSocket: () => {} });
jest.spyOn(DynamicLinks, 'getSocialAuthParams').mockImplementation(() => jest.fn());
jest.spyOn(OAuth2, 'handleIsOauthFlow').mockImplementation(() => jest.fn());
jest
  .spyOn(ReactQuery, 'useQuery')
  .mockImplementation(jest.fn().mockReturnValue({ data: undefined, isLoading: false, isSuccess: true }));

jest.mock('./src/utils/crash-handlers', () => ({
  withErrorLogging:
    (fn, fnName) =>
    async (...args) => {
      try {
        return await fn?.(...args);
      } catch (error) {
        console.log(`Mocked error on ${fnName}:`, error);
        throw error;
      }
    },
}));

const EmbeddedLinkViewNativeComponent = (props) => {
  return <View {...props} />;
};

jest.mock('react-native-plaid-link-sdk', () => ({
  // Export the mock component
  EmbeddedLinkViewNativeComponent,
  // Export other functions or constants if needed
  create: jest.fn(),
  open: jest.fn(),
  LinkExit: jest.fn(),
}));

jest.mock('newrelic-react-native-agent', () => ({
  __esModule: true,
  default: {
    startAgent: jest.fn(),
    setUserId: jest.fn(),
    log: jest.fn(),
    setJSAppVersion: jest.fn(),
    LogLevel: {
      INFO: 'INFO',
    },
  },
}));

jest.mock('@react-native-community/push-notification-ios');
jest.mock('react-native-safe-area-context', () => mockSafeAreaContext);
jest.mock('react-native/Libraries/EventEmitter/NativeEventEmitter.js', () =>
  // eslint-disable-next-line import/extensions
  require('react-native/Libraries/EventEmitter/__mocks__/NativeEventEmitter.js')
);

jest.mock('@react-native-clipboard/clipboard', () => ({
  setString: jest.fn(),
}));

jest.mock('./src/services/deeplink');
jest.mock('./src/analytics/mixpanel/service', () => {
  const real = jest.requireActual('./src/analytics/mixpanel/service');

  return {
    ...real,
    reset: jest.fn(),
  };
});

jest.mock('./src/utils/vibrate');

jest.mock('./src/utils/backHandler');

jest.mock('redux-persist', () => {
  const real = jest.requireActual('redux-persist');
  return {
    ...real,
    persistReducer: jest.fn().mockImplementation((config, reducers) => reducers),
  };
});

jest.mock('bitlabs', () => {
  return {
    __esModule: true,
    BitLabsOfferWall: ({ onOfferClick, onSurveyComplete }) => {
      onOfferClick('123');
      onSurveyComplete('123');
      return <></>;
    },
    getSurveys: jest.fn((token, userId, onSuccess) => {
      onSuccess([
        {
          id: '1',
          value: 100,
        },
        {
          id: '2',
          value: 200,
        },
      ]);
    }),
  };
});

jest.mock('@react-native-firebase/analytics', () => {
  return {
    __esModule: true,
    default: () => ({
      logEvent: jest.fn(),
      logScreenView: jest.fn(),
    }),
  };
});

jest.mock('react-native-graph', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: () => ({
      SelectionDotProps: jest.fn(),
      LineGraph: react.View,
    }),
    LineGraph: react.View,
  };
});

jest.mock('@shopify/react-native-skia', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: () => ({
      Group: jest.fn(),
      Line: react.View,
      DashPathEffect: jest.fn(),
    }),
  };
});

jest.mock('react-native-appsflyer', () => {
  return {
    __esModule: true,
    default: {
      setCustomerUserId: () => {},
      getAppsFlyerUID: (cb) => cb(null, 1),
    },
  };
});

jest.mock('react-native-raw-bottom-sheet', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
  };
});

jest.mock('react-native-push-notification', () => {
  return {
    __esModule: true,
    default: {
      createChannel: () => {},
      checkPermissions: () => {},
      configure: () => {},
    },
    configure: () => {},
    createChannel: () => {},
    checkPermissions: () => {},
    namedExport: {
      configure: () => {},
      createChannel: () => {},
    },
  };
});

jest.mock('./src/components/icon.tsx', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    Icon: react.Text,
    namedExport: {
      Icon: react.Text,
    },
  };
});

jest.mock('rn-fetch-blob', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    config: () => {},
  };
});

jest.mock('expo-local-authentication', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    supportedAuthenticationTypesAsync: () => [],
    hasHardwareAsync: () => false,
    isEnrolledAsync: () => false,
  };
});

jest.mock('@ops/zbd-unleash-client', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    isToggleEnabled: () => {},
    initializeUnleash: jest.fn(),
    setSingleContextField: jest.fn(),
    getContext: jest.fn(() => ({ userId: '' })),
    updateContext: jest.fn(),
    isReady: true,
    setUserId: jest.fn(),
  };
});

jest.mock('@invertase/react-native-apple-authentication', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    appleAuth: {
      Operation: '',
      Scope: '',
    },
  };
});

jest.mock('react-native-webview', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    WebView: react.View,
  };
});

jest.mock('react-native-keyboard-aware-scroll-view', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    KeyboardAwareScrollView: react.View,
  };
});

jest.mock('react-native-ios-context-menu', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    ContextMenuButton: react.View,
  };
});

jest.mock('uuid', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    v4: () => {},
  };
});

jest.mock('@onfido/react-native-sdk', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    Onfido: { start: () => {} },
    OnfidoCaptureType: { Photo: '' },
  };
});

jest.mock('react-native-localize', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    getCountry: () => '',
  };
});

jest.mock('mixpanel-react-native', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    Mixpanel() {
      return {
        getPeople: () => ({ set: () => {} }),
        init: () => {},
        getDistinctId: () => {},
        identify: function identify() {},
        registerSuperProp: () => {},
        registerSuperProperties: () => {},
        flush: () => {},
      };
    },
  };
});

jest.mock('react-native-device-info', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    getUniqueId: () => '',
    getBundleId: () => '',
  };
});

jest.mock('react-native-notifier', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    Easing: { ease: () => {} },
    Notifier: { showNotification: () => {} },
  };
});

jest.mock('expo-camera', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    Camera: react.View,
    CameraView: react.View,
  };
});

jest.mock('expo-constants', () => {
  return {
    __esModule: true,
    default: {
      statusBarHeight: 20,
      platform: { ios: {} },
      manifest: {
        extra: {
          appVariant: '',
        },
      },
      expoConfig: {
        extra: {
          appVariant: '',
        },
      },
    },
    platform: { ios: {} },
  };
});

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);

jest.mock('react-native-material-ripple', () => {
  const react = require('react-native');
  return {
    __esModule: true,
    default: react.View,
    TouchableRipple: react.TouchableOpacity,
  };
});

jest.mock('@intercom/intercom-react-native', () => ({
  logEvent: jest.fn(),
  logout: jest.fn(),
  loginUnidentifiedUser: jest.fn(),
  updateUser: jest.fn(),
  loginUserWithUserAttributes: jest.fn(),
  setLauncherVisibility: jest.fn(),
  Visibility: { VISIBLE: true },
  IntercomEvents: { IntercomUnreadCountDidChange: '' },
  addEventListener: jest.fn(),
  Space: { messages: jest.fn },
  presentSpace: jest.fn(),
}));

jest.mock('@sentry/react-native', () => ({
  init: jest.fn(),
  setUser: jest.fn(),
  ReactNavigationInstrumentation: jest.fn(),
  ReactNativeTracing: jest.fn(),
  captureException: jest.fn(),
  reactNavigationIntegration: jest.fn(),
  reactNativeTracingIntegration: jest.fn(),
}));

jest.mock('react-native-tapresearch', () => {
  const actualModule = jest.requireActual('../src/__mocks__/react-native-tapresearch.ts');
  return {
    __esModule: true,
    default: {
      setUniqueUserIdentifier: jest.fn(),
      displayEvent: jest.fn(),
      setReceiveRewardCollection: jest.fn(),
      initWithApiToken: jest.fn(),
      showSurveyWallWithParams: jest.fn(),
    },
    tapResearchEmitter: { addListener: jest.fn() },
    ...actualModule,
  };
});

jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');

  // The mock for `call` immediately calls the callback which is incorrect
  // So we override it with a no-op
  Reanimated.default.Value = () => ({
    interpolate: () => 1,
  });
  Reanimated.default.call = () => {};
  Reanimated.default.addWhitelistedUIProps = () => {};
  Reanimated.useSharedValue = () => ({ value: 1, interpolate: () => 1 });
  Reanimated.useAnimatedStyle = jest.fn();
  Reanimated.useWorkletCallback = jest.fn();
  Reanimated.useDerivedValue = jest.fn();
  Reanimated.makeMutable = jest.fn();
  Reanimated.useAnimatedGestureHandler = jest.fn();
  Reanimated.useAnimatedReaction = jest.fn();
  Reanimated.withTiming = jest.fn();
  Reanimated.withDelay = jest.fn();
  Reanimated.withRepeat = jest.fn();
  Reanimated.FadeInDown = { delay: () => {} };
  Reanimated.FadeOutDown = { delay: () => {} };
  Reanimated.FadeIn = { delay: () => ({ duration: () => {} }), duration: () => {} };
  Reanimated.FadeOut = { delay: () => {}, duration: () => {} };
  Reanimated.ZoomInEasyDown = { springify: () => ({ stiffness: () => ({ delay: () => {} }) }) };
  Reanimated.Easing = {
    in: jest.fn(),
    out: jest.fn(),
    value: jest.fn(),
    inOut: jest.fn(),
    bezier: jest.fn(),
  };
  Reanimated.Transition = {
    in: jest.fn(),
    out: jest.fn(),
    value: jest.fn(),
    inOut: jest.fn(),
  };
  // eslint-disable-next-line func-names
  Reanimated.Value = function () {
    // eslint-disable-next-line func-names
    this.interpolate = function () {
      return 1;
    };
  };
  return Reanimated;
});

beforeAll(() => {
  jest.useFakeTimers({ advanceTimers: true });
});

// Silence the warning: Animated: `useNativeDriver` is not supported because the native animated module is missing
// Mock the Animated module to prevent native driver warnings
jest.mock('react-native/Libraries/Animated/NativeAnimatedModule');


jest.mock('@sparkfabrik/react-native-idfa-aaid', () => ({
  getAdvertisingInfo: jest.fn(),
}));

jest.mock('@react-navigation/native', () => {
  const React = require('react');
  const actual = {
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      dispatch: jest.fn(),
      setOptions: jest.fn(),
      addListener: jest.fn(() => () => {}), // Return unsubscribe function
      removeListener: jest.fn(),
      canGoBack: jest.fn(),
      getParent: jest.fn(),
      getState: jest.fn(),
      reset: jest.fn(),
      setParams: jest.fn(),
    }),
    useRoute: jest.fn(() => ({
      key: 'test-key',
      name: 'TestScreen',
      params: {},
    })),
    useNavigationState: jest.fn((selector) => {
      const mockState = {
        routes: [{ name: 'MockScreen', key: 'mock-key' }],
        index: 0,
      };
      return selector ? selector(mockState) : mockState;
    }),
    useFocusEffect: jest.fn(),
    useIsFocused: () => true,
    NavigationContainer: ({ children }) => children,
    CommonActions: {
      navigate: jest.fn(),
      goBack: jest.fn(),
      reset: jest.fn(),
      setParams: jest.fn(),
    },
    StackActions: {
      push: jest.fn(),
      pop: jest.fn(),
      popToTop: jest.fn(),
      replace: jest.fn(),
    },
    DrawerActions: {
      openDrawer: jest.fn(),
      closeDrawer: jest.fn(),
      toggleDrawer: jest.fn(),
    },
    TabActions: {
      jumpTo: jest.fn(),
    },
    createNavigatorFactory: jest.fn(() => () => ({
      Navigator: ({ children }) => children,
      Screen: ({ children }) => children,
    })),
  };
  return actual;
});

jest.mock('@react-navigation/material-top-tabs', () => ({
  createMaterialTopTabNavigator: jest.fn(() => ({
    Navigator: ({ children }) => children,
    Screen: ({ children }) => children,
  })),
}));

jest.mock('expo-video', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    VideoView: React.forwardRef((props, ref) => <View {...props} ref={ref} />),
    useVideoPlayer: jest.fn(() => ({
      play: jest.fn(),
      pause: jest.fn(),
      seek: jest.fn(),
      replace: jest.fn(),
      release: jest.fn(),
      muted: false,
      playing: false,
      currentTime: 0,
      duration: 0,
      volume: 1,
      playbackRate: 1,
      status: 'idle',
    })),
  };
});

jest.mock('lottie-react-native', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props) => <View {...props} />;
});

jest.mock('react-native-toast-message', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: {
      show: jest.fn(),
      hide: jest.fn(),
      success: jest.fn(),
      error: jest.fn(),
      info: jest.fn(),
    },
    BaseToast: View,
    ErrorToast: View,
    InfoToast: View,
    SuccessToast: View,
  };
});

NativeModules.SettingsManager = NativeModules.SettingsManager || {
  settings: {
    AppleLocale: 'en_US',
    AppleLanguages: ['en-US'],
  },
};

NativeModules.I18nManager = NativeModules.I18nManager || {
  localeIdentifier: 'en_US',
};
