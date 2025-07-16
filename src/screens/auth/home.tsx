/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import styled from 'styled-components/native';
import { Platform, ActivityIndicator } from 'react-native';
import React, { useCallback, useEffect, useState, memo, useMemo } from 'react';
import Animated, { FadeOut, FadeIn } from 'react-native-reanimated';
import LottieView from 'lottie-react-native';
import { useSelector } from 'react-redux';
import Constants from 'expo-constants';

// Utils
import { retrieveLastLogin } from '../../utils/last-login';
import { navigate } from '../../router/navigation-service';
import { getHasSignedIn } from '../../utils/user';
import { NotifierComponent, NotifierType } from '../../utils/toast';
import { isBoolean } from '../../utils/type';

// Services
import { isToggleEnabled } from '../../services/unleash';

// Components
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { Button } from '../../components/atoms/buttons/button';
import { IconButton } from '../../components/atoms/buttons/icon-button';
import { RenderDevEnv } from '../../components/developer-helpers/app-variant';
import { Header } from './header';
import AppleIcon from '../../components/svg/apple-icon';
import DiscordIcon from '../../components/svg/discord-icon';
import GoogleIcon from '../../components/svg/google-icon';
import BitstampLogo from '../../components/svg/bitstamp-icon';
import { Icon } from '../../components/icon';

// Selectors
import { selectAuthError } from '../../selectors/account';

// Constants
import { APPLE_TYPE, BITSTAMP_TYPE, DISCORD_TYPE, EMAIL_TYPE, GOOGLE_TYPE } from '../../constants/auth';
import { PLATFORM_IOS } from '../../constants/platform';
import {
  LOGIN_ROUTE,
  SIGNUP_FORM_ROUTE,
  SUPPORT_MENU,
  TERMS_AND_CONDITIONS_ROUTE,
  WEB_VIEW_ROUTE,
} from '../../constants/routes';
import { RESIZE_CONTAIN } from '../../constants/image';
import {
  AUTH_EMAIL_LOGIN_BTN,
  AUTH_HOME_WRAPPER,
  AUTH_EMAIL_LOGIN_BTN_2,
  AUTH_SIGNUP_WRAPPER_ID,
  AUTH_SIGN_UP_BTN,
  GO_TO_LOGIN_SCREEN_ID,
} from '../../constants/tests';
import { ICONS, REMIX } from '../../constants/icons';
import { maintenanceMode } from '../../constants/messages';
import { UNLEASH_EU_GO_LIVE, UNLEASH_MAINTENANCE_BANNER } from '../../constants/unleash';
import {
  AUTH_RISK_WARNING_BTN,
  AUTH_SIGN_UP_WITH_EMAIL_BTN,
  OAUTH_SIGNUP_WITH_GOOGLE_ID,
} from '../../../e2e/test/constants';
import { ZBD_RISK_WARNING } from '../../constants/app-links';
import { colors, spacing, typo } from '../../theme';

// Hooks
import { useScreen } from '../../hooks/useScreen';
import { ForceRetryFingerprintConditions } from '../../constants/fingerprint';
import { RESER_AUTH_ERROR } from '../../constants/actions';

// Hooks
import { useIntercom } from '../../hooks/useIntercom';
import { useLaunchDataNoAuth } from '../../hooks/query/useLaunchDataNoAuth';
import { useAppDispatch } from '../../hooks/redux';
import { useFingerprint } from '../../hooks/useFingerprint';

// Assets
import logo from '../../assets/images/auth/logo.png';
import wavesAnimation from '../../assets/animations/lottie/waves.json';
import header from '../../assets/images/auth/header.png';

// Actions
import { oauth } from '../../actions/oauth';
import { setMustRetryFingerprint } from '../../actions/fingerprint';

// Types
import { OAUTH_TYPE } from '../../types/account/oauth';

const Wrapper = styled.ScrollView`
  flex: 1;
  height: 100%;
`;

const InnerWrapper = styled(Animated.ScrollView)`
  flex: 1;
  height: 100%;
  padding: 0px 30px;
`;

const LogoWrapper = styled.View`
  align-items: center;
  justify-content: center;
  margin-top: ${({ $isInMaintenance, $version }) =>
    $isInMaintenance && $version === 0
      ? 20
      : $isInMaintenance
      ? 0
      : Platform.OS === PLATFORM_IOS
      ? Constants.statusBarHeight
      : 20}px;
`;

const OauthPanel = styled.View`
  display: flex;
  align-items: center;
  justify-content: center;
  justify-content: space-between;
  flex-direction: row;
`;

const Description = styled.Text`
  color: white;
  text-align: center;
  font-size: ${({ $small }) => ($small ? typo.size.pico : typo.size.middle)}px;
  margin: ${({ $small }) => ($small ? 10 : 0)}px 0px 30px;
  font-family: ${typo.main.whyteRegular};
`;

const Span = styled.Text`
  text-transform: capitalize;
`;

const SeperatorText = styled.View`
  padding: 0px 10px;
`;

const Seperator = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  margin: 30px 0px;
`;

const SeperatorLine = styled.View`
  background-color: ${colors.lightGray5};
  height: 0.75px;
  flex-grow: 1;
`;

const ContactSupportText = styled.Text`
  color: white;
  text-align: center;
  font-size: 14px;
  margin: 10px 0 30px 0px;
  font-family: ${typo.main.whyteBold};
`;

const Support = styled.TouchableOpacity`
  width: 100%;
  z-index: 1;
`;

const Link = styled.Text`
  text-decoration-line: underline;
`;

const Image = styled.Image`
  width: 120px;
  height: 48px;
`;

const OnboardingAnimation = styled.View`
  width: 100%;
  position: relative;
  margin-top: -50px;
`;

const HeaderWrapper = styled.View<{ $marginTop: number; $marginBottom: number }>`
  align-items: center;
  justify-content: center;
  height: ${({ $height }) => $height}px;
  margin-top: ${({ $marginTop }) => $marginTop || 0}px;
  margin-bottom: ${({ $marginBottom }) => $marginBottom || 0}px;
`;

const HeaderImage = styled.Image`
  width: 100%;
  height: ${({ $height }) => $height}px;
`;

const MaintenanceWrapper = styled.View`
  margin: 0px ${spacing.base * 3}px 0px;
`;

const buttonStyles = {
  backgroundColor: colors.magicBlue,
};

const contentContainerStyle = {
  paddingTop: 20,
};

// File Utility Functions
// Setting outside component to prevent re-rendering
const riskWarning = () => navigate(WEB_VIEW_ROUTE, { uri: ZBD_RISK_WARNING });
const goToSupport = () => navigate(SUPPORT_MENU);

export const AuthHomeScreen = memo(({ route }: { route: Record<string, any> }) => {
  const { screenWidth, screenHeight } = useScreen();
  const [lastLoginMethod, setLastLoginMethod] = useState<string | null>(null);
  const [version, setVersion] = useState(1);
  const [aspectRatio, setAspectRatio] = useState(1);
  const [isInMaintenance, setIsInMaintenance] = useState(undefined);
  const dispatch = useAppDispatch();
  const { maintenanceBanner: maintenanceBannerMagneto } = useLaunchDataNoAuth();
  const { initAnonIntercom } = useIntercom();
  const [imageHeight, setImageHeight] = useState(0);
  const [isEuGoLiveEnabled, setIsEuGoLiveEnabled] = useState(undefined);
  const authError = useSelector(selectAuthError);
  const { reloadFingerprint } = useFingerprint();

  useEffect(() => {
    if (route?.params?.signIn) setVersion(0);
  }, [route?.params?.signIn]);

  const checkForceFingerprint = useCallback(({ errorMessage }: { errorMessage }) => {
    if (
      errorMessage.startsWith(ForceRetryFingerprintConditions.BlockedGeneral) ||
      errorMessage.startsWith(ForceRetryFingerprintConditions.InvalidVisitor)
    ) {
      dispatch(setMustRetryFingerprint(true));
      reloadFingerprint();
      dispatch({ type: RESER_AUTH_ERROR });
    }
  }, []);

  useEffect(() => {
    if (authError) {
      checkForceFingerprint({ errorMessage: authError.error?.message || '' });
    }
  }, [authError]);

  const handleEuGoLiveFlag = useCallback(async () => {
    const euGoLiveFlag = await isToggleEnabled(UNLEASH_EU_GO_LIVE);
    setIsEuGoLiveEnabled(euGoLiveFlag);
  }, []);

  useEffect(() => {
    initAnonIntercom();
    handleEuGoLiveFlag();
  }, []);

  const handleLastLogin = useCallback(async () => {
    const method = await retrieveLastLogin();
    setLastLoginMethod(method);
  }, []);

  const handleHasLoggedIn = useCallback(async () => {
    setVersion((await getHasSignedIn()) ? 0 : 1);
  }, []);

  const handleIsMaintenance = useCallback(async () => {
    const maintenanceBannerUnleash = await isToggleEnabled(UNLEASH_MAINTENANCE_BANNER);
    setIsInMaintenance(maintenanceBannerMagneto || maintenanceBannerUnleash);
  }, [maintenanceBannerMagneto]);

  useEffect(() => {
    handleHasLoggedIn();
  }, [handleHasLoggedIn]);

  useEffect(() => {
    handleIsMaintenance();
  }, [handleIsMaintenance]);

  useEffect(() => {
    handleLastLogin();
  }, [handleLastLogin]);

  const renderIcon = useCallback((method): React.ReactNode => {
    switch (method) {
      case GOOGLE_TYPE:
        return <GoogleIcon />;
      case DISCORD_TYPE:
        return <DiscordIcon />;
      case BITSTAMP_TYPE:
        return <BitstampLogo />;
      case APPLE_TYPE:
        return <AppleIcon />;
      default:
        return <Icon type="remix" name={ICONS.RMX_MAIL} color="white" size={20} />;
    }
  }, []);

  const renderLastMethodIcon = useMemo(() => {
    switch (lastLoginMethod) {
      case GOOGLE_TYPE:
        return <GoogleIcon />;
      case DISCORD_TYPE:
        return <DiscordIcon />;
      case BITSTAMP_TYPE:
        return <BitstampLogo />;
      case APPLE_TYPE:
        return <AppleIcon />;
      default:
        return <Icon type="remix" name={ICONS.RMX_MAIL} color="white" size={20} />;
    }
  }, [lastLoginMethod]);

  const TermsComponent = useCallback(
    () => (
      <Description $small>
        If you’re using a VPN, please disable it before signing up. ZBD does not allow VPN usage. By continuing you
        acknowledge you have read the{' '}
        <Link testID={AUTH_RISK_WARNING_BTN} onPress={riskWarning}>
          ZBD Risk Warning
        </Link>
        .
      </Description>
    ),
    []
  );

  const emailAuthAction = useCallback(() => {
    navigate(LOGIN_ROUTE);
  }, []);

  const oauth2Action = useCallback(
    ({ loginMethod }: { loginMethod: OAUTH_TYPE }) => {
      dispatch(oauth({ oauthProvider: loginMethod, isLogin: true }));
    },
    [dispatch]
  );

  const renderMaintenanceBanner = useCallback(
    () => (
      <MaintenanceWrapper>
        <NotifierComponent text1={maintenanceMode} type={NotifierType.Error} isStatic />
      </MaintenanceWrapper>
    ),
    [isInMaintenance]
  );

  const onLayout = useCallback(
    (event): void => {
      const { height: componentsHeight } = event.nativeEvent.layout;
      const newHeight = parseInt(
        String(screenHeight - (parseInt(componentsHeight) + (isInMaintenance ? 70 : 0)) - spacing.base * 12)
      );
      if (imageHeight !== newHeight) setImageHeight(newHeight);
    },
    [isInMaintenance, imageHeight]
  );

  useEffect(() => {
    const { w: width, h: height } = wavesAnimation;
    if (width && height) {
      setAspectRatio(width / height);
    }
  }, []);

  const animationHeight = screenWidth / aspectRatio;

  const iconOnPress = useCallback(
    (method: string) =>
      method === EMAIL_TYPE ? emailAuthAction() : oauth2Action({ loginMethod: method as OAUTH_TYPE }),
    []
  );

  const navigateToTerms = useCallback(
    ({ provider }: { provider: string }) => navigate(TERMS_AND_CONDITIONS_ROUTE, { provider }),
    []
  );

  const signUpAction = useCallback(({ provider }: { provider: OAUTH_TYPE | 'email' }) => {
    if (provider === EMAIL_TYPE) {
      return navigate(SIGNUP_FORM_ROUTE, {
        preSignIn: true,
      });
    }
    return dispatch(oauth({ oauthProvider: provider }));
  }, []);

  const handleProviderOnPress = useCallback(
    ({ provider }: { provider: OAUTH_TYPE | 'email' }) => {
      if (isEuGoLiveEnabled) {
        return navigateToTerms({ provider });
      }
      return signUpAction({ provider });
    },
    [emailAuthAction, oauth2Action, isEuGoLiveEnabled]
  );

  const setVersionOne = useCallback(() => setVersion(1), []);
  const setVersionZero = useCallback(() => setVersion(0), []);

  const headerTopMargin = useMemo(() => (isInMaintenance && version === 0 ? 20 : isInMaintenance ? 0 : 20), []);
  const headerBottomMargin = useMemo(() => (isInMaintenance ? 0 : lastLoginMethod ? 16 : 24), []);

  const shouldShowSignUpButtons = useMemo(() => {
    return isBoolean(isEuGoLiveEnabled);
  }, [version, isEuGoLiveEnabled]);

  return (
    <ScreenWrapperContainer bgColor={colors.blackBlue} noBottom>
      <Wrapper
        testID={AUTH_HOME_WRAPPER}
        contentContainerStyle={contentContainerStyle}
        showsVerticalScrollIndicator={false}
      >
        {isInMaintenance && renderMaintenanceBanner()}
        {version === 1 ? (
          <>
            <LogoWrapper $version={version} $isInMaintenance={!!isInMaintenance} $addMargin={!lastLoginMethod}>
              <Image resizeMode={RESIZE_CONTAIN} source={logo} />
            </LogoWrapper>
            <OnboardingAnimation>
              <LottieView
                source={wavesAnimation}
                style={{
                  width: screenWidth,
                  height: animationHeight,
                }}
                resizeMode="cover"
                autoPlay
                loop
              />
            </OnboardingAnimation>
          </>
        ) : (
          <>
            {!!imageHeight && (
              <HeaderWrapper
                $version={version}
                $marginTop={headerTopMargin}
                $marginBottom={headerBottomMargin}
                $isInMaintenance={!!isInMaintenance}
                $height={imageHeight}
                $addMargin={!lastLoginMethod}
              >
                <HeaderImage
                  maxWidth={screenWidth - spacing.base * 8}
                  $height={imageHeight}
                  resizeMode={RESIZE_CONTAIN}
                  source={header}
                />
              </HeaderWrapper>
            )}
          </>
        )}

        {version === 0 && (
          <InnerWrapper key="key-v0" onLayout={onLayout} entering={FadeIn} exiting={FadeOut}>
            {lastLoginMethod && (
              <Description>
                Your last login was with <Span>{lastLoginMethod}</Span>
              </Description>
            )}
            {/* Handling issues with dynamic keys for e2e testing */}
            {lastLoginMethod === EMAIL_TYPE || !lastLoginMethod ? (
              <Button
                key={'last-login-email'}
                testID={AUTH_EMAIL_LOGIN_BTN}
                accessibilityLabel={AUTH_EMAIL_LOGIN_BTN}
                onPress={() => iconOnPress(EMAIL_TYPE)}
                gutterBottom={25}
                text="Sign In"
                leftIcon={renderLastMethodIcon}
                style={buttonStyles}
              />
            ) : (
              <Button
                onPress={() => iconOnPress(lastLoginMethod)}
                gutterBottom={25}
                text="Sign In"
                leftIcon={renderLastMethodIcon}
                style={buttonStyles}
              />
            )}

            <OauthPanel>
              {lastLoginMethod !== EMAIL_TYPE && lastLoginMethod && (
                <IconButton
                  key={EMAIL_TYPE}
                  testID={AUTH_EMAIL_LOGIN_BTN_2}
                  accessibilityLabel={AUTH_EMAIL_LOGIN_BTN_2}
                  icon={renderIcon(EMAIL_TYPE)}
                  style={{ ...buttonStyles, flex: 1, marginRight: spacing.base * 3 }}
                  onPress={() => iconOnPress(EMAIL_TYPE)}
                />
              )}
              {[GOOGLE_TYPE, APPLE_TYPE, DISCORD_TYPE, BITSTAMP_TYPE].map((method, index) => {
                if (lastLoginMethod === method) return null;
                if (!lastLoginMethod && method === EMAIL_TYPE) return null;
                if (method === APPLE_TYPE && Platform.OS !== PLATFORM_IOS) return null;

                const handleMarginRight = () => {
                  if (index < 3) return spacing.base * 3;
                  return 0;
                };

                return (
                  <IconButton
                    key={method}
                    testID={`auth-${method}`}
                    accessibilityLabel={`auth-${method}`}
                    icon={renderIcon(method)}
                    style={{ ...buttonStyles, flex: 1, marginRight: handleMarginRight() }}
                    onPress={() => iconOnPress(method)}
                  />
                );
              })}
            </OauthPanel>
            <Seperator>
              <SeperatorLine />
              <SeperatorText>
                <Header gutterBottom={0} size="small">
                  OR
                </Header>
              </SeperatorText>
              <SeperatorLine />
            </Seperator>
            <Button
              testID={AUTH_SIGN_UP_BTN}
              accessibilityLabel={AUTH_SIGN_UP_BTN}
              style={{ ...buttonStyles }}
              onPress={setVersionOne}
              gutterBottom={25}
              text="Create a New Account"
            />
            <TermsComponent />
            <Support onPress={goToSupport}>
              <ContactSupportText>Contact Support</ContactSupportText>
            </Support>
          </InnerWrapper>
        )}
        {version === 1 && (
          <InnerWrapper key="key-v1" entering={FadeIn} exiting={FadeOut} testID={AUTH_SIGNUP_WRAPPER_ID}>
            {shouldShowSignUpButtons ? (
              <>
                <Button
                  onPress={() => handleProviderOnPress({ provider: GOOGLE_TYPE })}
                  gutterBottom={25}
                  text="Sign up with Google"
                  leftIcon={<GoogleIcon />}
                  style={buttonStyles}
                  testID={OAUTH_SIGNUP_WITH_GOOGLE_ID}
                  accessibilityLabel={OAUTH_SIGNUP_WITH_GOOGLE_ID}
                />
                <Button
                  onPress={() => handleProviderOnPress({ provider: EMAIL_TYPE })}
                  gutterBottom={25}
                  text="Sign up with email"
                  testID={AUTH_SIGN_UP_WITH_EMAIL_BTN}
                  accessibilityLabel={AUTH_SIGN_UP_WITH_EMAIL_BTN}
                  leftIcon={<Icon type={REMIX} name={ICONS.RMX_MAIL} color={colors.white} size={20} />}
                  style={buttonStyles}
                />
                {Platform.OS === PLATFORM_IOS && (
                  <Button
                    onPress={() => handleProviderOnPress({ provider: APPLE_TYPE })}
                    gutterBottom={25}
                    text="Sign up with Apple"
                    leftIcon={<AppleIcon />}
                    style={buttonStyles}
                  />
                )}
              </>
            ) : (
              <ActivityIndicator color={colors.lime} size={22} />
            )}
            <TermsComponent />
            <Support accessibilityLabel={GO_TO_LOGIN_SCREEN_ID} testID={GO_TO_LOGIN_SCREEN_ID} onPress={setVersionZero}>
              <ContactSupportText>Already have an account? Sign in</ContactSupportText>
            </Support>
          </InnerWrapper>
        )}
        <RenderDevEnv isAuthScreen />
      </Wrapper>
    </ScreenWrapperContainer>
  );
});
