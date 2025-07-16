/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { Text, View, TextInput, StyleSheet } from 'react-native';
import React, { PureComponent } from 'react';
import BigNumber from 'bignumber.js';
import { Formik, Field } from 'formik';

// Components
import { TopPadding } from '../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { BottomActions } from '../components/bottom-actions';
import { SectionTitle } from '../components/section-title';
import { InputMessage } from '../components/input-message';
import { NumericTextInput } from '../components/numeric-text-input';
import { NavBarContainer } from '../containers/nav-bar';
import { KeyboardScrollView } from '../components/keyboard-scroll-view';

// Constants
import { CREATE_VOUCHERS_SCREEN_WRAPPER_ID } from '../constants/tests';
import { backHandler } from '../utils/backHandler';
import { ICONS, REMIX } from '../constants/icons';
import { CREATE_VOUCHER_SCHEMA } from '../constants/validation-schemas';
import { vars, spacing, typo } from '../theme';

// Utils
import { goBack } from '../router/navigation-service';

// Types
import { ButtonTypes } from '../types/components/atoms/button';

const PAGE_TITLE = 'Voucher';
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  inputWrapper: {
    borderBottomWidth: vars.borderWidth,
  },
  input: {
    fontSize: typo.size.regular,
    fontFamily: typo.main.regular,
    paddingVertical: 2 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
  },
  errTxt: {
    paddingVertical: 7,
    fontSize: typo.size.small,
    fontFamily: typo.main.regular,
    paddingHorizontal: 3 * spacing.base,
  },
  amountInput: {
    fontSize: 36,
    fontFamily: typo.main.semiBold,
    paddingVertical: 2 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
  },
  satsWrapper: {
    width: '100%',
    position: 'relative',
  },
  satsTextWrapper: {
    right: 20,
    width: 80,
    height: 40,
    top: 85 / 2 - 20,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    justifyContent: 'center',
    borderWidth: vars.borderWidth,
    borderRadius: vars.borderRadius,
  },
  satsText: {
    fontSize: typo.size.small,
    textTransform: 'uppercase',
    fontFamily: typo.main.semiBold,
    letterSpacing: typo.letterSpacing.loose,
  },
});

type Props = {
  theme: Record<string, any>;
  wallet: Record<string, any>;
  account: Record<string, any>;
  voucher: Record<string, any>;
  navigation: Record<string, any>;
  createVoucher: (...args: Array<any>) => any;
};

export class CreateVoucherScreen extends PureComponent<Props> {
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
  close: (...args: Array<any>) => any = () => goBack();
  createVoucher: (...args: Array<any>) => any = async (values: Record<string, any>) => {
    const { amount, description } = values;
    const {
      createVoucher,
      account: { data: accountData },
    } = this.props;
    const parsedCommasAmount = amount && amount.split(',').join('');
    const bnAmountSats = new BigNumber(parsedCommasAmount).toString();
    await createVoucher({
      description,
      amount: bnAmountSats,
      userId: accountData.id,
      walletId: accountData.userWalletId,
    });
  };

  render(): any {
    const initialValues = {
      amount: '',
      description: '',
    };
    const {
      theme,
      voucher: { isFetching },
    } = this.props;
    return (
      <ScreenWrapperContainer
        testID={CREATE_VOUCHERS_SCREEN_WRAPPER_ID}
        style={[
          styles.wrapper,
          {
            backgroundColor: theme.colors.voucherCreateBackground,
          },
        ]}
      >
        <NavBarContainer
          title={PAGE_TITLE}
          leftIconName={ICONS.ARROW_LEFT}
          leftIconOnPress={this.close}
          leftIconColor={theme.colors.textPrimary}
          navbarWrapperStyles={{
            borderBottomWidth: 0,
          }}
        />
        <Formik
          validateOnChange={false}
          onSubmit={this.createVoucher}
          validationSchema={CREATE_VOUCHER_SCHEMA}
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
                      backgroundColor: theme.colors.voucherCreateBackground,
                    },
                  ]}
                >
                  <TopPadding />
                  <SectionTitle label="Amount (Satoshis)" />
                  <View style={styles.satsWrapper}>
                    <View
                      style={[
                        styles.inputWrapper,
                        {
                          borderBottomColor: theme.colors.textInputBorder,
                          backgroundColor: theme.colors.textInputBackground,
                        },
                      ]}
                    >
                      <Field name="amount">
                        {({ meta }) => (
                          <>
                            <NumericTextInput
                              maxLength={6}
                              placeholder={'250'}
                              keyboardType={'numeric'}
                              onBlur={handleBlur('amount')}
                              onChangeText={handleChange('amount')}
                              value={values.amount}
                              placeholderTextColor={theme.colors.textInputPlaceholder}
                              style={[
                                styles.amountInput,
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
                    <View
                      style={[
                        styles.satsTextWrapper,
                        {
                          borderColor: theme.colors.listItemBorder,
                          backgroundColor: theme.colors.background,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.satsText,
                          {
                            color: theme.colors.listItemDescription,
                          },
                        ]}
                      >
                        Sats
                      </Text>
                    </View>
                  </View>
                  <SectionTitle label="Note" />
                  <View
                    style={[
                      styles.inputWrapper,
                      {
                        borderBottomColor: theme.colors.textInputBorder,
                        backgroundColor: theme.colors.textInputBackground,
                      },
                    ]}
                  >
                    <Field name="description">
                      {({ meta }) => (
                        <>
                          <TextInput
                            value={values.description}
                            placeholder={'Invite for Johnny'}
                            onBlur={handleBlur('description')}
                            onChangeText={handleChange('description')}
                            placeholderTextColor={theme.colors.textInputPlaceholder}
                            style={[
                              styles.input,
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
                <BottomActions
                  isFixed
                  isVertical
                  buttonOneLabel="Create Voucher"
                  buttonOneType={ButtonTypes.MAGIC_BLUE_BUTTON}
                  buttonOneIsLoading={isFetching}
                  buttonOneOnPress={handleSubmit}
                  buttonOneIcon={ICONS.RMX_CHECKBOX_LINE}
                  buttonOneIconType={REMIX}
                />
              </>
            );
          }}
        </Formik>
      </ScreenWrapperContainer>
    );
  }
}
