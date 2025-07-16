/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import LottieView from 'lottie-react-native';
import styled from 'styled-components/native';
import { Text } from 'react-native';
import { useSelector } from 'react-redux';
import React, { useEffect, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import Animated, { FadeOut, FadeIn } from 'react-native-reanimated';

// Hooks
import { useScreen } from '../../hooks/useScreen';

// Constants
import { colors, typo } from '../../theme';
import { FORGOT_PASSWORD_ROUTE } from '../../constants/routes';
import {
  AUTH_BTN_SUBMIT_FORM,
  AUTH_INPUT_EMAIL,
  AUTH_INPUT_PASSWORD,
  AUTH_LOGIN_SCREEN_CONTAINER,
  AUTH_SIGN_IN_FORGOT_PASS,
} from '../../constants/tests';

// Actions
import { clearAuthErrors, login } from '../../actions/login';

// Selectors
import { selectAccount } from '../../selectors/account';
// Screens
import { AuthNavbar } from './auth-navbar';

// Components
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { Button } from '../../components/atoms/buttons/button';
import { Input } from '../../components/atoms/input';
import { AnimatedTouchable } from '../../components/animated-touchable';
import { KeyboardScrollView } from '../../components/keyboard-scroll-view';
import { TopPadding } from '../../components/atoms/top-padding';

// Utils
import { goBack, navigate } from '../../router/navigation-service';
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

// Assets
import zbdAnimation from '../../assets/animations/lottie/ZBDLoader.json';

const Wrapper = styled.View`
  flex: 1;
  background-color: ${colors.offWhite3};
  padding: 0px 30px 0px 30px;
`;

const Header = styled(Text)`
  font-size: 32px;
  color: ${colors.offBlack2};
  font-family: ${typo.main.whyteBold};
  letter-spacing: 1px;
  text-align: center;
  margin-bottom: 20px;
`;

const BoldText = styled.Text`
  font-family: ${typo.main.whyteBold};
  color: ${colors.offBlack2};
  margin-top: 5px;
`;

const AnimationWrapper = styled(Animated.View)<{ $screenWidth: number; $screenHeight: number }>`
  top: 0;
  left: 0;
  z-index: 20;
  width: ${({ $screenWidth }) => $screenWidth}px;
  position: absolute;
  height: ${({ $screenHeight }) => $screenHeight}px;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.9);
`;

export const LoginScreen = ({ route }: { route: Record<string, any> }) => {
  const { screenWidth, screenHeight } = useScreen();
  const account = useSelector(selectAccount);
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showLoading, setShowLoading] = useState<boolean>(false);
  const isFocused = useIsFocused();
  useAndroidBackButton();

  useEffect(() => {
    dispatch(clearAuthErrors());

    if (route?.params?.email) setEmail(route.params.email);
    if (route?.params?.password) setPassword(route.params.password);
  }, []);

  useEffect(() => {
    isFocused && setShowLoading(false);
  }, [isFocused]);

  useEffect(() => {
    setShowLoading(!!account.isLoggingIn);
  }, [account.isLoggingIn]);

  const handleSubmit = () =>
    dispatch(
      login({
        email,
        password,
      })
    );

  const handlePasswordChange = (text) => {
    dispatch(clearAuthErrors());
    setPassword(text);
  };

  const handleEmailChange = (text) => {
    dispatch(clearAuthErrors());
    setEmail(text);
  };

  const lottieStyles = {
    width: 300,
    height: 150,
  };

  return (
    <ScreenWrapperContainer bgColor={colors.offWhite3}>
      <KeyboardScrollView keyboardShouldPersistTaps="always">
        <AuthNavbar onBack={goBack} />
        <TopPadding />
        <Wrapper testID={AUTH_LOGIN_SCREEN_CONTAINER}>
          <Header>Sign In</Header>
          <Input
            testID={AUTH_INPUT_EMAIL}
            accessibilityLabel={AUTH_INPUT_EMAIL}
            value={email}
            onChangeText={handleEmailChange}
            textContentType="emailAddress"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="Email"
            autoCorrect={false}
            style={{
              color: colors.offBlack2,
            }}
            gutterBottom={25}
            error={!!account.error}
          />
          <Input
            testID={AUTH_INPUT_PASSWORD}
            accessibilityLabel={AUTH_INPUT_PASSWORD}
            value={password}
            onChangeText={handlePasswordChange}
            placeholder="Password"
            style={{
              color: colors.offBlack2,
            }}
            showPasswordActive
            type="password"
            error={!!account.error}
            gutterBottom={25}
          />
          <Button
            testID={AUTH_BTN_SUBMIT_FORM}
            accessibilityLabel={AUTH_BTN_SUBMIT_FORM}
            disabled={!email || !password}
            onPress={handleSubmit}
            gutterBottom={20}
            text="Sign In"
            loading={account.isLoggingIn}
          />
          <AnimatedTouchable testID={AUTH_SIGN_IN_FORGOT_PASS} onPress={() => navigate(FORGOT_PASSWORD_ROUTE)}>
            <BoldText>Forgot your password?</BoldText>
          </AnimatedTouchable>
        </Wrapper>
      </KeyboardScrollView>
      {showLoading && (
        <AnimationWrapper $screenWidth={screenWidth} $screenHeight={screenHeight} entering={FadeIn} exiting={FadeOut}>
          <LottieView source={zbdAnimation} autoPlay speed={1.3} loop={true} style={lottieStyles} />
        </AnimationWrapper>
      )}
    </ScreenWrapperContainer>
  );
};
