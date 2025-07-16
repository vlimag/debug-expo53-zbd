import React, { useState, useEffect, useCallback, useMemo } from 'react';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import { View } from 'react-native';

// Actions
import { patchUser } from '../actions/patch-user';
import { setUserBirthday } from '../actions/user';
import { setHasRenderedScreen } from '../actions/events';

// Components
import { SignUpBirthday } from './auth/signup_birthday';
import { AuthNavbar } from './auth/auth-navbar';
import { SignUpInput } from './auth/signup_email';
import { KeyboardScrollView } from '../components/keyboard-scroll-view';
import { TopPadding } from '../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { ProgressBar } from '../components/progress-bar';
import { EarnSatsScreen } from './earn-sats';
import { VerifyEmail } from './verify-email';

// Constants
import { US_CODE } from '../constants/location';
import { GOOGLE_TYPE } from '../constants/auth';
import { colors, spacing, typo } from '../theme';
import { ONBOARDING_SCREEN_WRAPPER_ID } from '../constants/tests';
import { AUTH_NAME_SCREEN_INPUT, AUTH_NAME_SCREEN_NEXT_BTN } from '../../e2e/test/constants';

// Utils
import { formatAdjoeBday } from '../utils/datetime';
import { useIsAppleOauth } from '../hooks/useIsAppleOauth';
import { getCountryIp } from '../utils/location';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { useInitAdjoe } from '../hooks/useInitAdjoe';
import { usePreferences } from '../hooks/query/usePreferences';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Selectors
import { selectEmailVerified, selectOauthType } from '../selectors/account';

const Wrapper = styled.View<{ $usePadding: boolean }>`
  flex: 1;
  padding: ${({ $usePadding }) => ($usePadding ? '0px 30px' : '0px')};
`;

const Header = styled.Text`
  font-size: 32px;
  color: ${colors.offBlack2};
  font-family: ${typo.main.whyteRegular};
  letter-spacing: 1px;
  text-align: center;
  line-height: 36px;
  margin: ${spacing.base * 2}px 0;
`;

export const OnboardingScreen = ({
  trackOnboarding,
  onOnboardingFinished,
}: {
  trackOnboarding: () => void;
  onOnboardingFinished: () => void;
}) => {
  useAndroidBackButton(null, true);
  const [date, setDate] = useState(new Date());
  const [fullName, setFullName] = useState('');
  const emailVerified = useSelector(selectEmailVerified);
  const oauthType = useSelector(selectOauthType);
  const [step, setStep] = useState(!emailVerified || oauthType === GOOGLE_TYPE ? 0 : 1);
  const [isBDSet, setIsBDSet] = useState(false);
  const isAppleOauth = useIsAppleOauth();
  const dispatch = useAppDispatch();
  const initAdJoe = useInitAdjoe({ location: 'Onboarding' });
  const { updateUserPreferences } = usePreferences();
  const [totalSteps, setTotalSteps] = useState<number>(0);
  const [currentStep, setCurrentStep] = useState<number>(3);

  // we set this here for force the animation in in the wallet screen when it gets displayed
  // 5 seconds after onboarding mounted because this flag gets set to true in app.tsx before then
  useEffect(() => {
    trackOnboarding();

    setTimeout(() => {
      dispatch(setHasRenderedScreen(false));
    }, 5000);
  }, []);

  useEffect(() => {
    if (emailVerified && oauthType !== GOOGLE_TYPE) {
      setStep(1);
    }
  }, [emailVerified, oauthType]);

  useEffect(() => {
    setTotalSteps(isAppleOauth || oauthType === GOOGLE_TYPE ? 3 : 4);
    setCurrentStep(step + (isAppleOauth ? 1 : 0));
  }, [oauthType, isAppleOauth, step]);

  const incrementStep = useCallback(() => setStep((oldStepNumber) => oldStepNumber + 1), []);

  const handleUserLocation = useCallback(async () => {
    const res = await getCountryIp();
    const location = res || US_CODE;
    updateUserPreferences({ country: location });
  }, []);

  useEffect(() => {
    initAdJoe();
  }, []);

  useEffect(() => {
    if (isAppleOauth) incrementStep();
  }, [isAppleOauth, incrementStep]);

  const handleName = useCallback(() => {
    dispatch(
      patchUser({
        name: fullName,
      })
    );
    incrementStep();
  }, [fullName, incrementStep]);

  const handleBirthday = useCallback(async () => {
    const bday = await dispatch(setUserBirthday({ dateOfBirth: formatAdjoeBday(date), isBDSet }));
    if (bday) setIsBDSet(true);
    handleUserLocation();
    incrementStep();
  }, [incrementStep, date, isBDSet]);

  const handleGoBack = useCallback(() => setStep((oldStep) => oldStep - 1), []);

  const handleNameChange = useCallback(
    (v: string) => {
      (/^[A-Za-z\s]+$/.test(v) || v === '') && setFullName(v);
    },
    [setFullName]
  );

  const renderFullNameStep = useMemo(
    () => (
      <>
        <Header>{'Enter Your Full\nName'}</Header>
        <SignUpInput
          value={fullName}
          onChange={handleNameChange}
          handleSubmit={handleName}
          inputProps={{
            placeholder: 'Full Name',
            autoCompleteType: 'text',
            keyboardType: 'default',
            textContentType: 'name',
            testID: AUTH_NAME_SCREEN_INPUT,
            accessibilityLabel: AUTH_NAME_SCREEN_INPUT,
          }}
          ctaProps={{
            testID: AUTH_NAME_SCREEN_NEXT_BTN,
            accessibilityLabel: AUTH_NAME_SCREEN_NEXT_BTN,
          }}
        />
      </>
    ),
    [fullName, handleName, handleNameChange]
  );

  const renderBirthdayStep = useMemo(
    () => (
      <>
        <Header>{'When Is Your\nBirthday?'}</Header>
        <SignUpBirthday handleSubmit={handleBirthday} onChange={setDate} date={date} />
      </>
    ),
    [date]
  );

  const renderFinalStep = useMemo(() => {
    return (
      <EarnSatsScreen key="earn-sats" handleTrackStep={incrementStep} onOnboardingFinished={onOnboardingFinished} />
    );
  }, []);

  const steps = useMemo(() => {
    const steps = [renderFullNameStep, renderBirthdayStep, renderFinalStep];

    oauthType !== GOOGLE_TYPE &&
      steps.unshift(
        <VerifyEmail
          key="verify-email"
          goToNextStepOfOnboarding={() => {
            incrementStep();
          }}
        />
      );

    return steps;
  }, [renderFullNameStep, renderBirthdayStep, onOnboardingFinished, oauthType]);

  const renderStep = useCallback(() => {
    return steps[step];
  }, [step, steps]);

  const stepsThatRequireKeyboard = useMemo(() => {
    // name or email step depending on the google oauth type or email respectively
    const steps = [0];
    if (oauthType !== GOOGLE_TYPE) {
      // full name step
      steps.push(1);
    }

    return steps;
  }, [oauthType]);

  /**
   * We have to wrap the children in this KeyboardScrollView when
   * the children contains a text input.
   */
  const maybeRenderInsideKeyboardWrapper = useCallback(
    (children: React.JSX.Element, bypassKeyboard: boolean) =>
      bypassKeyboard ? (
        children
      ) : (
        <KeyboardScrollView
          contentContainerStyle={{
            // do not change to flex:1
            height: stepsThatRequireKeyboard.includes(step) ? 'auto' : '100%',
          }}
        >
          {children}
        </KeyboardScrollView>
      ),
    []
  );

  return (
    <ScreenWrapperContainer bgColor={colors.offWhite3} testID={ONBOARDING_SCREEN_WRAPPER_ID}>
      {!isAppleOauth && step > 1 && step < 3 && <AuthNavbar onBack={handleGoBack} />}
      <TopPadding />
      <ProgressBar totalSteps={totalSteps} currentStep={currentStep} />
      {maybeRenderInsideKeyboardWrapper(
        <View key={step} style={{ flex: 1 }}>
          <Wrapper $usePadding={step !== steps.length - 1}>{renderStep()}</Wrapper>
        </View>,
        !stepsThatRequireKeyboard.includes(step)
      )}
    </ScreenWrapperContainer>
  );
};
