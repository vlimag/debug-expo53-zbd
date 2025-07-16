/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import { ViewStyle } from 'react-native';

// Actions
import { signUp } from '../../actions/signup';
import { clearAuthErrors } from '../../actions/login';

// Selectors
import { selectAccount } from '../../selectors/account';

// Utils
import { goBack } from '../../router/navigation-service';
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';
import { backHandler } from '../../utils/backHandler';

// Components
import { AuthNavbar } from './auth-navbar';
import { KeyboardScrollView } from '../../components/keyboard-scroll-view';
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { TopPadding } from '../../components/atoms/top-padding';
import { SignUpPassword } from './signup_password';
import { SignUpInput } from './signup_email';

// Constants
import { typo, colors, spacing } from '../../theme';
import { SIGNUP_FORM_SIGNED_ROUTE } from '../../constants/routes';
import { AUTH_EMAIL_SIGNUP_INPUT, AUTH_SIGN_UP_FORMS_WRAPPER } from '../../constants/tests';
import { AUTH_SIGNUP_EMAIL_SCREEN_NEXT_BTN } from '../../../e2e/test/constants';
import { EMAIL_HAS_BEEN_TAKEN } from '../../constants/auth';

// Hooks
import { useAppDispatch } from '../../hooks/redux';

// Types
import { SignUpUserPayloadType } from '../../types/account/user';

const Wrapper = styled.View`
  flex: 1;
  background-color: ${colors.offWhite3};
  padding: 0px 30px;
`;

const Header = styled.Text`
  font-size: 32px;
  color: ${colors.offBlack2};
  font-family: ${typo.main.medium};
  letter-spacing: 1px;
  text-align: center;
  line-height: 36px;
  margin: ${spacing.base * 2}px 0;
`;

type SignUpFormProps = {
  route: Record<string, any>;
};

export const SignUpForm = ({ route }: SignUpFormProps) => {
  const account = useSelector(selectAccount);
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState(0);
  const { params } = route;
  const { preSignIn } = params || {};
  const navigation = useNavigation();
  const emailTaken = account?.error?.error?.message?.includes(EMAIL_HAS_BEEN_TAKEN);

  useAndroidBackButton(undefined, preSignIn);
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (!preSignIn) return true; // Prevent back action

        return false; // Allow back action
      };

      backHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => backHandler.removeEventListener('hardwareBackPress', onBackPress);
    }, [step])
  );

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e: any) => {
      const currentRouteName = navigation?.getState()?.routes[navigation?.getState()?.index]?.name;
      if (!preSignIn && currentRouteName === SIGNUP_FORM_SIGNED_ROUTE) e.preventDefault(); // Prevent swipe back
    });
    return () => unsubscribe();
  }, [navigation, step]);
  const [passwordValidation, setPasswordValidation] = useState<any>({
    oneUppercase: false,
    oneNumber: false,
    oneLowercase: false,
    numCharacters: false,
  });

  const handleHeaderTitle = () => {
    if (step === 0) return 'Enter Your\nEmail';
    return 'Choose Your\nPassword';
  };

  const handleEmailSubmit = () => {
    dispatch(clearAuthErrors());
    setStep(1);
  };

  const handleComponent = () => {
    if (step === 0)
      return (
        <SignUpInput
          inputProps={{ testID: AUTH_EMAIL_SIGNUP_INPUT, accessibilityLabel: AUTH_EMAIL_SIGNUP_INPUT }}
          isEmail
          ctaProps={{
            testID: AUTH_SIGNUP_EMAIL_SCREEN_NEXT_BTN,
            accessibilityLabel: AUTH_SIGNUP_EMAIL_SCREEN_NEXT_BTN,
          }}
          value={email}
          onChange={setEmail}
          handleSubmit={handleEmailSubmit}
        />
      );
    return (
      <SignUpPassword
        setStep={setStep}
        signUp={(d: SignUpUserPayloadType) => {
          dispatch(signUp(d));
        }}
        emailTaken={emailTaken}
        email={email}
        password={password}
        passwordValidation={passwordValidation}
        setPasswordValidation={setPasswordValidation}
        setPassword={setPassword}
        loading={account.isLoggingIn}
      />
    );
  };

  const heightStyle: { contentContainerStyle: ViewStyle } | {} =
    !preSignIn && step === 0
      ? {
          contentContainerStyle: {
            height: '100%',
          },
        }
      : {};

  const handleGoBack = () => {
    if (step === 0) return goBack();
    return setStep(step - 1);
  };

  return (
    <ScreenWrapperContainer bgColor={colors.offWhite3} accessibilityLabel={'email-sign-up-wrapper'}>
      <KeyboardScrollView {...heightStyle} keyboardShouldPersistTaps="always">
        {((!preSignIn && step !== 0) || preSignIn) && <AuthNavbar onBack={handleGoBack} />}
        <TopPadding />
        <Wrapper testID={AUTH_SIGN_UP_FORMS_WRAPPER}>
          {
            <>
              <Header>{handleHeaderTitle()}</Header>
              {handleComponent()}
            </>
          }
        </Wrapper>
      </KeyboardScrollView>
    </ScreenWrapperContainer>
  );
};
