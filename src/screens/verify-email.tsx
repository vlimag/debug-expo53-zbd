import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';
import { useIsFocused } from '@react-navigation/native';
import { AppState, AppStateStatus, Keyboard, Platform } from 'react-native';

// Components
import { TopPadding } from '../components/atoms/top-padding';
import { Button } from '../components/atoms/buttons/button';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { Input } from '../components/atoms/input';
import { KeyboardScrollView } from '../components/keyboard-scroll-view';

// Utils
import { isIphoneX } from '../utils/iphone-x';
import { trackEmailConfirmed } from '../analytics/mixpanel/events';
import { getVisitorData } from '../utils/get-visitor-data';
import { navigate } from '../router/navigation-service';
import { getEmailConfirmationCode, storeEmailConfirmationCode } from '../utils/email-verification';

// Selectors
import { selectAccountUserId, selectUserEmail } from '../selectors/account';

// Actions
import { validateEmailVerification, sendEmailVerification } from '../actions/email-verification';
import { logout } from '../actions/logout';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { useScreen } from '../hooks/useScreen';

// Contants
import { typo, spacing, colors } from '../theme';
import { EventProviders, LogoutReasons } from '../constants/analytics';
import { HOME_ROUTE } from '../constants/routes';
import { PLATFORM_IOS } from '../constants/platform';
import { AUTH_VERIFY_EMAIL_INPUT, AUTH_VERIFY_EMAIL_SCREEN_NEXT_BTN } from '../../e2e/test/constants';

const OutterWrapper = styled.TouchableOpacity`
  flex: 1;
`;

const Bottom = styled.View`
  justify-content: flex-end;
`;

const Wrapper = styled.View`
  padding: 0px 30px;
  flex: 1;
`;

const Header = styled.Text`
  font-size: 32px;
  color: ${colors.offBlack};
  font-family: ${typo.main.whyteRegular};
  letter-spacing: 1px;
  text-align: center;
  line-height: 36px;
  margin: ${spacing.base * 2}px 0;
`;

const DescriptionText = styled.Text`
  font-family: ${typo.main.whyteRegular};
  color: ${colors.offBlack};
  text-align: center;
  font-weight: 400;
  font-size: 14px;
  margin-bottom: 24px;
`;

const BottomDesc = styled.Text`
  color: ${colors.offBlack};
  font-family: ${typo.main.whyteRegular};
  margin-right: 4px;
`;

const TextButton = styled.TouchableOpacity`
  flex-direction: row;
  bottom: 0;
  justify-content: center;
  padding-bottom: ${isIphoneX() ? 40 : 15}px;
`;

const IconText = styled.Text`
  color: ${colors.offBlack};
  font-family: ${typo.main.whyteBold};
  margin-right: 4px;
`;

type Props = {
  goToNextStepOfOnboarding?: () => void;
};

export const VerifyEmail = ({ goToNextStepOfOnboarding }: Props) => {
  const { screenHeight } = useScreen();
  const userEmail = useSelector(selectUserEmail);
  const userId = useSelector(selectAccountUserId);
  const dispatch = useAppDispatch();
  const [emailConfirmationCode, setEmailConfirmationCode] = useState('');
  const isFocused = useIsFocused();

  const [offsetY, setYOffset] = useState(0);

  /**
   * this loads the email confirmation code the user obtained
   * clicking the link in the confirmation email
   */
  const loadEmailConfirmationCode = useCallback(async () => {
    if (emailConfirmationCode === '') {
      const code = await getEmailConfirmationCode();
      // do not use this code anymore
      storeEmailConfirmationCode(null);
      code && setEmailConfirmationCode(code);
    }
  }, [emailConfirmationCode]);

  const handleAppStateChange = useCallback(
    async (state: AppStateStatus) => state === 'active' && loadEmailConfirmationCode(),
    [loadEmailConfirmationCode]
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => subscription && subscription.remove?.();
  }, [handleAppStateChange]);

  useEffect(() => {
    loadEmailConfirmationCode();
  }, [isFocused, loadEmailConfirmationCode]);

  const [loadingEmailValidation, setLoadingEmailValidation] = useState(false);
  const isValidEmailCode = useRef(false);

  const navigateToOnboarding = () => {
    if (goToNextStepOfOnboarding) goToNextStepOfOnboarding();
    else navigate(HOME_ROUTE);
  };

  const handleTrackEmailVerification = async () => {
    const { visitorId } = await getVisitorData();
    trackEmailConfirmed({
      visitor_id: visitorId,
      zbd_user_id: userId,
      analyticsTargets: [EventProviders.AppsFlyer, EventProviders.Firebase, EventProviders.MixPanel],
    });
  };

  const validateEmailCode = () => {
    setLoadingEmailValidation(true);
    dispatch(
      validateEmailVerification(emailConfirmationCode, (success) => {
        isValidEmailCode.current = success;
        setTimeout(() => {
          setLoadingEmailValidation(false);
          if (success) {
            handleTrackEmailVerification();
            navigateToOnboarding();
          }
        }, 1000);
      })
    );
  };

  const handleSubmit = async () => {
    validateEmailCode();
  };

  const handleResend = () => dispatch(sendEmailVerification());

  const dismissKeyboard = () => Keyboard.dismiss();

  const children = useCallback(
    () => (
      <OutterWrapper onPress={dismissKeyboard}>
        <>
          <Header>{'Confirm Your\nEmail'}</Header>
          <DescriptionText>
            {'Enter the confirmation code we sent\nto '}
            {userEmail}
          </DescriptionText>
          <Input
            value={emailConfirmationCode}
            blurOnSubmit={false}
            textContentType="oneTimeCode"
            keyboardType="numeric"
            defaultValue={emailConfirmationCode}
            autoCapitalize="none"
            onChangeText={setEmailConfirmationCode}
            placeholder="Confirmation Code"
            testID={AUTH_VERIFY_EMAIL_INPUT}
            accessibilityLabel={AUTH_VERIFY_EMAIL_INPUT}
            style={{
              color: colors.offBlack,
              textAlign: 'center',
            }}
            gutterBottom={20}
            autoCompleteType="email"
          />
          <Button
            testID={AUTH_VERIFY_EMAIL_SCREEN_NEXT_BTN}
            accessibilityLabel={AUTH_VERIFY_EMAIL_SCREEN_NEXT_BTN}
            loading={loadingEmailValidation}
            disabled={!emailConfirmationCode || loadingEmailValidation}
            text="Next"
            onPress={handleSubmit}
          />
          <TextButton
            onPress={handleResend}
            style={{
              marginTop: 20,
            }}
          >
            <IconText>Resend confirmation code</IconText>
          </TextButton>
          <Bottom
            style={{ opacity: offsetY ? 1 : 0, paddingTop: offsetY }}
            ref={(view) => {
              if (!view) return;
              view.measureInWindow((x, y) => {
                // put text at the bottom of the screen
                setYOffset(screenHeight - y - (goToNextStepOfOnboarding ? 70 : 50));
              });
            }}
          >
            <TextButton
              onPress={() =>
                dispatch(
                  logout({
                    signOutReason: LogoutReasons.WrongSignupEmail,
                  })
                )
              }
            >
              <BottomDesc>Wrong Email?</BottomDesc>
              <IconText>Start Over &#x2192;</IconText>
            </TextButton>
          </Bottom>
        </>
      </OutterWrapper>
    ),
    [emailConfirmationCode, loadingEmailValidation, userEmail, dismissKeyboard]
  );

  // screen is part of onboarding
  if (goToNextStepOfOnboarding) return children();

  return (
    <ScreenWrapperContainer bgColor={colors.white}>
      {Platform.OS === PLATFORM_IOS ? (
        <>
          <TopPadding />
          <Wrapper>
            <KeyboardScrollView
              contentContainerStyle={{
                flex: 1,
              }}
            >
              {children()}
            </KeyboardScrollView>
          </Wrapper>
        </>
      ) : (
        <Wrapper style={{ marginTop: 20 }}>{children()}</Wrapper>
      )}
    </ScreenWrapperContainer>
  );
};
