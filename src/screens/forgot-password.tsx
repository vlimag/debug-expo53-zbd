/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useState } from 'react';
import { Formik } from 'formik';
import { TextInput, View, Text } from 'react-native';
import styled from 'styled-components/native';

// Actions
import { sendResetPasswordLink } from '../actions/reset-password';

// Components
import { Button } from '../components/atoms/button';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';
import { AuthNavbar } from './auth/auth-navbar';

// Utils
import { toastError, toastSuccess } from '../utils/toast';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { goBack, navigate } from '../router/navigation-service';

// Constants
import { FORGOT_PASSWORD_SCHEMA } from '../constants/validation-schemas';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { colors, typo } from '../theme';
import { RESET_SUCCESS_ROUTE } from '../constants/routes';
import { AUTH_RESET_PASS_WRAPPER } from '../constants/tests';

// Hooks
import { useAppDispatch } from '../hooks/redux';

const Wrapper = styled.View`
  flex: 1;
  background-color: ${colors.offWhite3};
  padding: 0 30px;
`;

const TitleText = styled(Text)`
  text-align: center;
  color: ${colors.offBlack2};
  font-size: 32px;
  letter-spacing: 1px;
  font-family: ${typo.main.whyteBold};
  line-height: 35px;
`;

const EmailInput = styled(TextInput)`
  margin-top: 25px;
  border: 1px solid ${({ $error }) => ($error ? colors.red2 : colors.lightGray6)};
  border-radius: 4px;
  padding: 13px 16px;
  font-weight: 400;
  color: ${colors.offBlack2};
  font-weight: 400;
  font-size: 14px;
`;

const ButtonView = styled(View)`
  margin-top: 25px;
`;

type HandleSubmitProps = {
  email: string;
};

export const ForgotPasswordScreen = () => {
  const dispatch = useAppDispatch();
  const [error, setError] = useState(null);
  useAndroidBackButton();

  const submit: (...args: Array<any>) => any = ({ email }: HandleSubmitProps) => {
    dispatch(sendResetPasswordLink(email));
    toastSuccess('Reset password completed. Please review below.');
    navigate(RESET_SUCCESS_ROUTE);
  };

  return (
    <ScreenWrapperContainer bgColor={colors.offWhite3}>
      <TopPadding />
      <AuthNavbar onBack={goBack} />
      <Formik
        initialValues={{
          email: '',
        }}
        onSubmit={submit}
        validationSchema={FORGOT_PASSWORD_SCHEMA}
      >
        {(formikProps) => {
          const {
            handleSubmit: onSubmit,
            handleChange: onChange,
            isSubmitting,
            handleBlur,
            values,
            validateForm,
          } = formikProps;
          const { email } = values;

          const handleSubmit = async (value: HandleSubmitProps) => {
            const { email: validationError } = await validateForm();

            if (validationError) {
              toastError(String(validationError));
              setError(validationError);
              return;
            }

            onSubmit(value as any);
          };

          const handleEmailChange = (value: string) => {
            onChange('email')(value);
            setError(null);
          };

          return (
            <Wrapper testID={AUTH_RESET_PASS_WRAPPER}>
              <TitleText>Reset{'\n'}Password</TitleText>
              <>
                <EmailInput
                  onChangeText={handleEmailChange}
                  placeholderTextColor={colors.darkGray3}
                  onBlur={handleBlur('email')}
                  autoCapitalize={'none'}
                  placeholder={'Email'}
                  textContentType={'emailAddress'}
                  keyboardType={'email-address'}
                  autoCorrect={false}
                  value={email}
                  $error={error}
                />
              </>
              <ButtonView>
                <Button label="Reset Password" onPress={handleSubmit} isLoading={isSubmitting} type={PRIMARY_BUTTON} />
              </ButtonView>
            </Wrapper>
          );
        }}
      </Formik>
    </ScreenWrapperContainer>
  );
};
