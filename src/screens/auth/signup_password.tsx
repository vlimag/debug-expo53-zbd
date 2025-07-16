/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import styled from 'styled-components/native';
import { TouchableOpacity } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

// Selectors
import { selectAuthDisclosures, selectIsFetchingDisclosures } from '../../selectors/compliance';

// Components
import { Input } from '../../components/atoms/input';
import { Button } from '../../components/atoms/buttons/button';
import { PrimaryLabel } from '../../components/atoms/styled-atoms/styled';

// Constants
import { ICONS } from '../../constants/icons';
import { colors, spacing, typo } from '../../theme';
import { AUTH_HOME_ROUTE } from '../../constants/routes';
import { DEFAULT_USER_FULL_NAME } from '../../constants/user';
import { AUTH_PASSWORD_SIGNUP_INPUT } from '../../constants/tests';
import { LOWERCASE, ONE_NUMBER, UPPERCASE } from '../../constants/regex';
import { AUTH_SIGNUP_PASS_SCREEN_NEXT_BTN } from '../../../e2e/test/constants';

// Utils
import { backHandler } from '../../utils/backHandler';
import { navigate } from '../../router/navigation-service';
import { filterAuthDisclosureIds } from '../../utils/compliance';

const Indicators = styled.View`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  margin-bottom: 20px;
`;

const IndicatorText = styled.Text`
  font-size: 12px;
  color: ${colors.offBlack2};
`;

const IndicatorWrapper = styled.View`
  flex-basis: 50%;
  flex-direction: row;
  align-items: center;
  margin-bottom: 3px;
`;

const IndicatorCircle = styled.View`
  background-color: ${({ valid }) => (valid ? colors.green2 : colors.red2)};
  height: 8px;
  width: 8px;
  border-radius: 4px;
  margin-right: 8px;
`;

const EmailTaken = styled(PrimaryLabel)`
  text-align: center;
  margin-top: 20px;
`;

const BoldText = styled.Text`
  font-family: ${typo.main.whyteBold};
`;

const Arrow = styled.Text`
  color: ${colors.magicBlue};
`;

type SignUpPasswordProps = {
  emailTaken: boolean;
  setPassword: (password: string) => void;
  password: string;
  email: string;
  setStep: (step: number) => void;
  passwordValidation: Record<string, any>;
  setPasswordValidation: (validation: Record<string, any>) => void;
  signUp: (params: Record<string, any>) => void;
  loading: boolean;
};

export const SignUpPassword = ({
  setStep,
  setPassword,
  password,
  passwordValidation,
  setPasswordValidation,
  loading,
  email,
  signUp,
  emailTaken,
}: SignUpPasswordProps) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState<boolean>(false);

  const authDisclosures = useSelector(selectAuthDisclosures);
  const isFetchingDisclosurses = useSelector(selectIsFetchingDisclosures);

  const disclosureIds = filterAuthDisclosureIds(authDisclosures);

  useEffect(() => {
    if (ref.current) {
      ref.current.focus();
    }
  }, [ref]);

  const [buttonDisabled, setButtonDisabled] = useState(true);
  const passwordIsValid =
    passwordValidation.oneUppercase &&
    passwordValidation.oneNumber &&
    passwordValidation.oneLowercase &&
    passwordValidation.numCharacters;

  const handlePasswordChange = (text) => {
    const newState = {
      oneUppercase: false,
      oneNumber: false,
      oneLowercase: false,
      numCharacters: false,
    };
    if (text.length >= 8) newState.numCharacters = true;
    if (ONE_NUMBER.test(text)) newState.oneNumber = true;
    if (LOWERCASE.test(text)) newState.oneLowercase = true;
    if (UPPERCASE.test(text)) newState.oneUppercase = true;
    setPasswordValidation(newState);
    setPassword(text);
  };

  useEffect(() => {
    const onBackButtonPressAndroid = () => {
      setStep(0);
      return true;
    };

    const backHandlerEvt = backHandler.addEventListener('hardwareBackPress', onBackButtonPressAndroid);
    return () => backHandlerEvt?.remove();
  }, []);

  useEffect(() => {
    if (passwordIsValid) setButtonDisabled(false);
  }, [passwordIsValid, password]);

  const renderIndicator = (key, value) => (
    <IndicatorWrapper key={key}>
      <IndicatorCircle valid={value} />
      {key === 'oneUppercase' && <IndicatorText>1 uppercase character</IndicatorText>}
      {key === 'oneLowercase' && <IndicatorText>1 lowercase character</IndicatorText>}
      {key === 'oneNumber' && <IndicatorText>1 number</IndicatorText>}
      {key === 'numCharacters' && <IndicatorText>8 characters</IndicatorText>}
    </IndicatorWrapper>
  );

  const handleSubmit = () => {
    signUp({
      email,
      password,
      inviteCode: 'mobilewallet52cb3941afa3fa1cc869cbeta',
      name: DEFAULT_USER_FULL_NAME,
      disclosureIds,
    });
  };

  const onPressRight = () => setVisible((prev) => !prev);

  return (
    <>
      <Input
        key="password"
        ref={ref}
        type={visible ? 'text' : 'password'}
        defaultValue={password ? password : ''}
        value={password}
        style={{
          color: colors.offBlack2,
        }}
        onChangeText={handlePasswordChange}
        placeholder="Password"
        testID={AUTH_PASSWORD_SIGNUP_INPUT}
        accessibilityLabel={AUTH_PASSWORD_SIGNUP_INPUT}
        gutterBottom={spacing.base * 3}
        iconRight={visible ? ICONS.EYE : ICONS.EYE_OFF}
        onPressRight={onPressRight}
      />
      <Indicators>
        {Object.keys(passwordValidation).map((item) => renderIndicator(item, passwordValidation[item]))}
      </Indicators>
      <Button
        testID={AUTH_SIGNUP_PASS_SCREEN_NEXT_BTN}
        accessibilityLabel={AUTH_SIGNUP_PASS_SCREEN_NEXT_BTN}
        loading={loading || isFetchingDisclosurses}
        disabled={buttonDisabled || emailTaken}
        text="Create Account"
        onPress={handleSubmit}
      />
      {emailTaken && (
        <TouchableOpacity onPress={() => navigate(AUTH_HOME_ROUTE, { signIn: true })}>
          <EmailTaken>
            Already a user? <BoldText>Sign In</BoldText> <Arrow>&#x2192;</Arrow>
          </EmailTaken>
        </TouchableOpacity>
      )}
    </>
  );
};
