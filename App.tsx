import LogRocket from "@logrocket/react-native";
import * as Sentry from "@sentry/react-native";
import { preventAutoHideAsync } from "expo-splash-screen";
import LottieView from "lottie-react-native";
import React, {
  Dispatch,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { LogBox, Text, View } from "react-native";
import { getBundleId } from "react-native-device-info";
import { setJSExceptionHandler } from "react-native-exception-handler";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { MenuProvider } from "react-native-popup-menu";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider, useSelector } from "react-redux";
import { useTheme } from "styled-components";
import styled from "styled-components/native";

// Store
import { store } from "./src/store";

// Components
import { CrashView } from "./src/components/error-handler/crash-view";
import ZBD from "./src/router";
import { UpdateAppScreen } from "./src/screens";

// Utils
import { Providers } from "./src/router/providers";
import { errorHandler } from "./src/utils/error-handler";
import { removeAppWokeUpFromPn } from "./src/utils/push-notifications";
import { setStatusBarPrimary } from "./src/utils/status-bar";

// Actions
import { fetchUserAgent } from "./src/actions/app";
import { setIsCheckingOnboarding } from "./src/actions/app-setting";
import { fetchDisclosures } from "./src/actions/compliance";
import { setHasRenderedScreen } from "./src/actions/events";
import { fetchTransactions } from "./src/actions/fetch-transactions";
import { fetchIdVerificationStatus } from "./src/actions/id-verification";
import { clearAuthStatus } from "./src/actions/oauth";

// Hooks
import {
  useAppInitialization,
  useAsyncSetup,
  useUpdateCheck,
} from "./src/hooks/initAppHooks";
import { useAds } from "./src/hooks/query/useAds";
import { useBirthday } from "./src/hooks/query/useBirthday";
import { useEarnPendingEarnings } from "./src/hooks/query/useEarnPendingEarnings";
import { useLaunchDataAuth } from "./src/hooks/query/useLaunchDataAuth";
import { useLaunchDataNoAuth } from "./src/hooks/query/useLaunchDataNoAuth";
import { useOnboardingQuest } from "./src/hooks/query/useOnboardingQuest";
import { usePreferences } from "./src/hooks/query/usePreferences";
import { useAppDispatch } from "./src/hooks/redux";
import { useAppReturn } from "./src/hooks/useAppReturn";
import { useEuCompliance } from "./src/hooks/useEuCompliance";
import { useInitAdjoe } from "./src/hooks/useInitAdjoe";
import { useRewardsSdkRedirect } from "./src/hooks/useRewardsSdkRedirect";
import { useSendDataAuth } from "./src/hooks/useSendDataAuth";

// Constants
import { version } from "./package.json";
import { CONFIG_ENV } from "./src/config/env";
import { LOGIN_LOADER_FADE_OUT_DELAY } from "./src/constants/animation";
import { PROD_APP_BUNDLE_ID } from "./src/constants/appsflyer";
import { DARK_THEME, LIGHT_THEME } from "./src/constants/themes";
import { colors } from "./src/theme";

// Assets
import zbdAnimation from "./src/assets/animations/lottie/zbd.json";
import zbdAnimation2 from "./src/assets/animations/lottie/ZBDLoader.json";
import bg from "./src/assets/images/splash_bg.png";

// Contexts &  Providers
import { InterstitialAdsProvider } from "./src/contexts/interstitial-ads-provider";
import { PromptProvider } from "./src/providers/prompt-provider";
import { useTapResearch } from "./src/providers/tap-research-provider";

// Services
import { deepLink, deepLinkListener } from "./src/services/deeplink";

// Selectors
import {
  selectAccountUserId,
  selectIsLoggingIn,
} from "./src/selectors/account";
import { selectAppError } from "./src/selectors/appHealth";
import { selectIsCheckingOnboarding } from "./src/selectors/appSetting";
import { selectIsLoadingNetwork } from "./src/selectors/network-manager";
import { selectTheme } from "./src/selectors/theme";

// Components
import ErrorBoundary from "./src/components/error-handler/error-boundary";

// Types
import { useScreen } from "./src/hooks/useScreen";
import { TokenHandled } from "./src/types/token-handled";

const lottieStyles = {
  width: 300,
  height: 150,
};

const routingInstrumentation = Sentry.reactNavigationIntegration({
  enableTimeToInitialDisplay: true,
});

if (__DEV__ && typeof expect === "undefined") {
  require("./reactotron-config");
}

const handleToken = () => {
  if (!__DEV__ && getBundleId() === PROD_APP_BUNDLE_ID)
    return CONFIG_ENV.SENTRY_DSN;
  return CONFIG_ENV.SENTRY_DSN_TEST;
};

const filterEvent = (msg, name) => {
  const stringsToFilter = [
    "Network Error",
    "NetworkError",
    "Non-Error",
    "onUnhandled",
  ];
  return stringsToFilter.some(
    (str) =>
      (msg || "").toLowerCase().includes(str.toLowerCase()) ||
      (name || "").toLowerCase().includes(str.toLowerCase())
  );
};

// Only initialize LogRocket for 5% of sessions
if (Math.random() < 0.05) {
  LogRocket.init(CONFIG_ENV.LOGROCKET_SLUG);
}

Sentry.init({
  dsn: handleToken(),
  beforeSend(
    event,
    hint: {
      originalException: { name: string; message: string };
    }
  ) {
    const name = hint.originalException.name;
    const msg = hint.originalException?.message || "";
    if (filterEvent(msg, name)) return null;
    return event;
  },
  attachScreenshot: true,
  release: `ZBD-App@${version}`,
  integrations: [Sentry.reactNativeTracingIntegration()],
  tracesSampleRate: 0.2,
  sessionTrackingIntervalMillis: 10000,
  enableAutoSessionTracking: true,
  ignoreErrors: [
    "Network request failed",
    "Failed to fetch",
    "NetworkError",
    "Network Error",
  ],
  debug: false,
});

// Handles exceptions in higher order components
setJSExceptionHandler((e, isFatal) => {
  const typeError = String(e || "").includes("TypeError");
  errorHandler(e, isFatal, typeError);
}, true);

// Prevent native splash screen from autohiding before App component declaration
preventAutoHideAsync()
  .then((result) =>
    console.log(`SplashScreen.preventAutoHideAsync() succeeded: ${result}`)
  )
  .catch(console.warn); // it's good to explicitly catch and inspect any error

// Ignoring deprecation warnings
LogBox?.ignoreLogs(["currentlyFocusedInput"]);

export const LottieWrapper = styled.View<{
  $screenWidth: number;
  $screenHeight: number;
}>`
  top: 0;
  left: 0;
  z-index: 3000;
  width: ${({ $screenWidth }) => $screenWidth}px;
  position: absolute;
  padding-bottom: 200px;
  height: ${({ $screenHeight }) => $screenHeight + 200}px;
  background-image: url(${bg});
`;

const ImageBackground = styled.ImageBackground<{ $screenWidth: number }>`
  flex: 1;
  width: ${({ $screenWidth }) => $screenWidth}px;
  align-items: center;
  justify-content: center;
`;

const AnimationWrapper = styled(Animated.View)<{
  $screenWidth: number;
  $screenHeight: number;
}>`
  top: 0;
  left: 0;
  z-index: 2000;
  width: ${({ $screenWidth }) => $screenWidth}px;
  padding-bottom: 70px;
  position: absolute;
  height: ${({ $screenHeight }) => $screenHeight + 70}px;
  align-items: center;
  justify-content: center;
  background-color: ${colors.dark};
`;

const RootView = memo(
  ({
    children,
    hideAnimation,
  }: {
    children: React.ReactNode;
    hideAnimation: boolean;
  }) => {
    const { screenWidth, screenHeight } = useScreen();
    const theme = useSelector(selectTheme);

    return (
      <GestureHandlerRootView
        style={{ flex: 1, backgroundColor: theme.colors.background, zIndex: 0 }}
      >
        {!hideAnimation && (
          <LottieWrapper
            $screenWidth={screenWidth}
            $screenHeight={screenHeight}
            style={{ backgroundColor: colors.offDark2, zIndex: 400 }}
          >
            <ImageBackground $screenWidth={screenWidth} source={bg}>
              <LottieView
                loop
                autoPlay
                speed={1.3}
                source={zbdAnimation}
                colorFilters={[]}
                style={{ height: 300, width: 300 }}
              />
            </ImageBackground>
          </LottieWrapper>
        )}
        {children}
      </GestureHandlerRootView>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.hideAnimation === nextProps.hideAnimation &&
      prevProps.children === nextProps.children
    );
  }
);

type MainProps = {
  setHideAnimation: Dispatch<boolean>;
  hideAnimation: boolean;
  requiredLoaders: boolean;
  isUpdating: boolean;
  tokenHandled: TokenHandled;
};

// Adding this helper to call specific hook after token is handled
// Detaching this from initialScreens as initial screens might change over time
const AuthHooks = memo(() => {
  useLaunchDataAuth();
  useBirthday();
  useAds();
  useEarnPendingEarnings();
  useEuCompliance();
  const theme = useTheme();
  useTapResearch();
  useRewardsSdkRedirect();
  useOnboardingQuest({ options: { enabled: true } });
  const { isLoading: isLoadingPreferences } = usePreferences();
  const dispatch = useAppDispatch();
  useSendDataAuth();

  const initAdjoe = useInitAdjoe({ location: "App Root" });

  useEffect(() => {
    dispatch(fetchIdVerificationStatus());
    // we gotta update firebase with valuable users
    // based on their transactions to optimize campaigns.
    // This makes sure we have the latest transactions on app launch
    setTimeout(() => {
      dispatch(fetchTransactions(1));
    }, 5000);
    setStatusBarPrimary(theme || { type: LIGHT_THEME });
  }, []);

  useEffect(() => {
    !isLoadingPreferences && initAdjoe();
  }, [isLoadingPreferences]);

  return null;
});

const MainContent = memo(
  ({
    setHideAnimation,
    hideAnimation,
    requiredLoaders,
    isUpdating,
    tokenHandled,
  }: MainProps) => {
    const { screenWidth, screenHeight } = useScreen();
    const { shouldBlockAppVersion } = useLaunchDataNoAuth();
    const [internalHideAnimation, setInternalHideAnimation] = useState(false);
    const isLoadingNetwork = useSelector(selectIsLoadingNetwork);
    const isLoggingIn = useSelector(selectIsLoggingIn);
    const userId = useSelector(selectAccountUserId);
    const isCheckingOnboarding = useSelector(selectIsCheckingOnboarding);
    const dispatch = useAppDispatch();
    const error = useSelector(selectAppError);
    const refLoggedIn = useRef(!userId);
    const { isLoadingFingerprint, isErrorFingerprint } = useAppInitialization({
      isUpdating,
      tokenHandled,
    });

    // show ZBD loader until fingerprint has loaded or errored out or until we're still loading the network status
    useEffect(() => {
      if (
        (!isLoadingFingerprint || isErrorFingerprint) &&
        internalHideAnimation &&
        !isLoadingNetwork
      ) {
        setHideAnimation(true);
        if (userId && !refLoggedIn.current && !isCheckingOnboarding) {
          dispatch(setHasRenderedScreen());
        }
      }
    }, [
      isLoadingFingerprint,
      isErrorFingerprint,
      setHideAnimation,
      internalHideAnimation,
      isLoadingNetwork,
      isCheckingOnboarding,
      userId,
    ]);

    // reset on signout
    useEffect(() => {
      if (!userId) {
        refLoggedIn.current = true;
        setStatusBarPrimary({ type: DARK_THEME });
      }
    }, [userId]);

    useEffect(() => {
      if (
        !isLoggingIn &&
        !isCheckingOnboarding &&
        refLoggedIn.current &&
        userId
      ) {
        setTimeout(() => {
          dispatch(setHasRenderedScreen());
        }, LOGIN_LOADER_FADE_OUT_DELAY);
      }
    }, [isLoggingIn, isCheckingOnboarding, userId]);

    useEffect(() => {
      dispatch(setIsCheckingOnboarding(false));
      dispatch(clearAuthStatus());
      dispatch(fetchUserAgent());
      dispatch(fetchDisclosures());
    }, []);

    useEffect(() => {
      if (hideAnimation && tokenHandled.handled) {
        deepLink();
        deepLinkListener();
      }
    }, [hideAnimation, tokenHandled]);

    const AuthHooksRender = useCallback(() => <AuthHooks />, [userId]);
    return error ? (
      <CrashView />
    ) : (
      <RootView hideAnimation={hideAnimation}>
        {(isCheckingOnboarding || isLoggingIn) && (
          <AnimationWrapper
            $screenWidth={screenWidth}
            $screenHeight={screenHeight}
            entering={FadeIn}
            exiting={FadeOut.delay(LOGIN_LOADER_FADE_OUT_DELAY)}
          >
            <LottieView
              source={zbdAnimation2}
              autoPlay
              speed={1.3}
              loop={true}
              style={lottieStyles}
            />
          </AnimationWrapper>
        )}
        {requiredLoaders && !isUpdating && tokenHandled.handled ? (
          shouldBlockAppVersion ? (
            <UpdateAppScreen />
          ) : (
            <InterstitialAdsProvider>
              <PromptProvider>
                {userId && <AuthHooksRender />}
                <ZBD
                  setInstrumentation={(navigator) => {
                    routingInstrumentation.registerNavigationContainer(
                      navigator
                    );
                  }}
                  setHideAnimation={setInternalHideAnimation}
                />
              </PromptProvider>
            </InterstitialAdsProvider>
          )
        ) : (
          <View />
        )}
      </RootView>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.hideAnimation === nextProps.hideAnimation &&
      prevProps.requiredLoaders === nextProps.requiredLoaders &&
      prevProps.isUpdating === nextProps.isUpdating &&
      prevProps.tokenHandled.handled === nextProps.tokenHandled.handled
    );
  }
);

const App = () => {
  const onAppActive = useCallback(() => {
    removeAppWokeUpFromPn();
  }, []);
  const { onActiveFinished: pnChecked } = useAppReturn({
    onActive: onAppActive,
  });
  const [requiredLoaders, setRequiredLoaders] = useState(false);
  const [hideAnimation, setHideAnimation] = useState(false);
  const [tokenHandled, setTokenHandled] = useState<TokenHandled>({
    handled: false,
    loggedIn: null,
  });
  const { screenWidth, screenHeight } = useScreen();
  const [isUpdating, setIsUpdating] = useState(!__DEV__);

  useUpdateCheck({ setIsUpdating, enabled: pnChecked });
  useAsyncSetup({ setRequiredLoaders, enabled: pnChecked });

  // @ts-ignore
  Text.defaultProps = Text.defaultProps || {};
  // @ts-ignore
  Text.defaultProps.allowFontScaling = false;
  // @ts-ignore
  View.defaultProps = View.defaultProps || {};
  // @ts-ignore
  View.defaultProps.collapsable = false;

  return (
    pnChecked && (
      <View
        style={{
          width: screenWidth,
          height: screenHeight,
          backgroundColor: colors.dark,
        }}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaProvider>
            <MenuProvider>
              <Provider store={store}>
                <Providers setTokenHandled={setTokenHandled}>
                  <ErrorBoundary>
                    <MainContent
                      setHideAnimation={setHideAnimation}
                      hideAnimation={hideAnimation}
                      requiredLoaders={requiredLoaders}
                      isUpdating={isUpdating}
                      tokenHandled={tokenHandled}
                    />
                  </ErrorBoundary>
                </Providers>
              </Provider>
            </MenuProvider>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </View>
    )
  );
};

export default App;
