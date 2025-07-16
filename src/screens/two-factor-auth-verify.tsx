/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { StyleSheet, TextInput, View } from 'react-native';
import React, { PureComponent } from 'react';
import { Formik, Field } from 'formik';
import { NavBarContainer } from '../containers/nav-bar';
import { KeyboardScrollView } from '../components/keyboard-scroll-view';
import { SectionTitle } from '../components/section-title';
import { Button } from '../components/atoms/button';
import { InputMessage } from '../components/input-message';
import { spacing, vars, typo } from '../theme';
import { isIphoneX } from '../utils/iphone-x';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { ICONS } from '../constants/icons';
import { TWO_FACTOR_VALIDATE_SCHEMA } from '../constants/validation-schemas';
import { goBack } from '../router/navigation-service';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';
import { backHandler } from '../utils/backHandler';

const PAGE_TITLE = 'Enter Token';
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  content: {
    paddingBottom: 5 * spacing.base,
  },
  inputWrapper: {
    width: '100%',
    borderBottomWidth: vars.borderWidth,
  },
  inputValue: {
    fontSize: 36,
    fontFamily: typo.main.semiBold,
    paddingVertical: 2 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
  },
  submitButtonWrapper: {
    width: '100%',
    marginTop: 30,
    marginBottom: 15,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: isIphoneX() ? 20 : 0,
  },
});

type Props = {
  theme: Record<string, any>;
  account: Record<string, any>;
  navigation: Record<string, any>;
  validate2FAToken: (...args: Array<any>) => any;
};

type State = {};

export class TwoFactorAuthVerifyScreen extends PureComponent<Props, State> {
  async componentDidMount() {
    backHandler.addEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  async componentWillUnmount() {
    backHandler.removeEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  onBackButtonPressAndroid = () => {
    goBack();
    return true;
  };
  submitInputVal: (...args: Array<any>) => any = (values: Record<string, any>) => {
    const { inputValue } = values;
    const { validate2FAToken, account } = this.props;
    const {
      twoFactorAuth: { userId: id, sessionId },
    } = account;
    validate2FAToken(inputValue, true, {
      sessionId,
      id,
    });
  };
  goToRoute: (...args: Array<any>) => any = (route: string) => {
    const {
      navigation: { navigate },
    } = this.props;
    navigate(route);
  };
  close: (...args: Array<any>) => any = () => goBack();

  render(): any {
    const {
      theme,
      account: { isFetching },
    } = this.props;
    const initialValues = {
      inputValue: '',
    };
    return (
      <ScreenWrapperContainer
        style={[
          styles.wrapper,
          {
            backgroundColor: theme.colors.twoFABackground,
          },
        ]}
      >
        <NavBarContainer title={PAGE_TITLE} leftIconName={ICONS.ARROW_LEFT} leftIconOnPress={this.close} />
        <Formik
          validateOnChange={false}
          onSubmit={this.submitInputVal}
          validationSchema={TWO_FACTOR_VALIDATE_SCHEMA}
          initialValues={initialValues}
        >
          {(formikProps) => {
            const { values, handleBlur, handleSubmit, handleChange } = formikProps;
            return (
              <>
                <KeyboardScrollView
                  contentContainerStyle={[
                    styles.content,
                    {
                      backgroundColor: theme.colors.twoFABackground,
                    },
                  ]}
                >
                  <TopPadding />
                  <SectionTitle label="Enter Token" />
                  <View
                    style={[
                      styles.inputWrapper,
                      {
                        backgroundColor: theme.colors.textInputBackground,
                        borderBottomColor: theme.colors.textInputBorder,
                      },
                    ]}
                  >
                    <Field name="inputValue">
                      {({ meta }) => (
                        <>
                          <TextInput
                            autoFocus
                            value={values.inputValue}
                            keyboardType="numeric"
                            placeholder="000000"
                            onChangeText={handleChange('inputValue')}
                            onBlur={handleBlur('inputValue')}
                            placeholderTextColor={theme.colors.textInputPlaceholder}
                            style={[
                              styles.inputValue,
                              {
                                color: theme.colors.textInputText,
                              },
                            ]}
                          />
                          <InputMessage isVisible={meta.touched && meta.error} message={meta.error} />
                        </>
                      )}
                    </Field>
                  </View>
                </KeyboardScrollView>
                <View style={styles.submitButtonWrapper}>
                  <Button
                    isFluid
                    label="Submit Token"
                    isLoading={isFetching}
                    icon={ICONS.CHECK_CIRCLE}
                    type={PRIMARY_BUTTON}
                    onPress={handleSubmit}
                  />
                </View>
              </>
            );
          }}
        </Formik>
      </ScreenWrapperContainer>
    );
  }
}
