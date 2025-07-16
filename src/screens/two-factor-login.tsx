/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { PureComponent } from 'react';
import styled from 'styled-components/native';
import Clipboard from '@react-native-clipboard/clipboard';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { KeyboardScrollView } from '../components/keyboard-scroll-view';
import { AnimatedTouchable } from '../components/animated-touchable';
import { Button } from '../components/atoms/button';
import { Icon } from '../components/icon';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { AUTH_HOME_ROUTE } from '../constants/routes';
import { ICONS, REMIX } from '../constants/icons';
import { colors, typo } from '../theme';
import { goBack, navigate } from '../router/navigation-service';
import { toastError } from '../utils/toast';
import { AuthNavbar } from './auth/auth-navbar';
import { TopPadding } from '../components/atoms/top-padding';
import { backHandler } from '../utils/backHandler';

const Wrapper = styled(ScreenWrapperContainer)`
  flex: 1;
  background-color: ${colors.offWhite3};
  padding: 0px 30px;
  flex-direction: column;
`;

const TitleText = styled.Text`
  font-family: ${typo.main.whyteBold};
  font-style: normal;
  font-size: 32px;
  line-height: 37px;
  text-align: center;
  letter-spacing: 1px;
  color: ${colors.offBlack2};
  margin-top: 25px;
`;

const SubtitleText = styled.Text`
  font-family: ${typo.main.whyteRegular};
  font-weight: 400;
  font-size: 14px;
  line-height: 20px;
  text-align: center;
  color: ${colors.darkGray3};
  margin-top: 12px;
`;

const InputWrapper = styled.View`
  border: 1px solid ${({ $error }) => ($error ? colors.red2 : colors.lightGray6)};
  border-radius: 4px;
  margin-top: 25px;
  padding: 5px 8px;
  display: flex;
  flex-direction: row;
  align-items: center;
`;

const TokenInput = styled.TextInput`
  font-family: ${typo.main.whyteBold};
  font-weight: 700;
  font-size: 24px;
  color: ${colors.lightGray5};
  text-align: center;
  flex: 1;
  margin-right: 10px;
`;

const IconWrapper = styled(AnimatedTouchable)`
  position: relative;
  left: -10px;
`;

const ButtonLink = styled(AnimatedTouchable)`
  margin-top: 30px;
`;

const ButtonText = styled.Text`
  font-family: ${typo.main.whyteRegular};
  font-weight: 700;
  font-size: 14px;
  line-height: 22px;
  color: ${colors.offBlack2};
  text-align: center;
`;

const SubmitButton = styled.View`
  margin-top: 25px;
`;

type Props = {
  route: Record<string, any>;
  account: Record<string, any>;
  navigation: Record<string, any>;
  validate2FAToken: (...args: Array<any>) => any;
  validate2FATokenError: (...args: Array<any>) => any;
  validate2FABackupCode: (...args: Array<any>) => any;
  resetValidate2FATokenErr: (...args: Array<any>) => any;
};

type State = {
  value: string;
  error: boolean;
  isBackupCode: boolean;
  isFetching: boolean;
};

export class TwoFactorLoginScreen extends PureComponent<Props, State> {
  state: State = {
    isBackupCode: false,
    isFetching: false,
    value: '',
    error: false,
  };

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
  handleGoBack: (...args: Array<any>) => any = () => {
    navigate(AUTH_HOME_ROUTE);
  };
  toggleBackupCode: (...args: Array<any>) => any = () => {
    this.setState((prevState) => ({
      isBackupCode: !prevState.isBackupCode,
    }));
    this.setState({
      value: '',
    });
  };
  handleChangeText: (...args: Array<any>) => any = (v) => {
    this.setState({
      value: v,
    });
    this.setState({
      error: false,
    });
    this.props.resetValidate2FATokenErr();
  };
  handleSubmit: (...args: Array<any>) => any = async () => {
    const { isBackupCode, value } = this.state;
    const {
      validate2FAToken,
      validate2FABackupCode,
      route: { params },
    } = this.props;

    if (isBackupCode) {
      if (value.length !== 10) {
        toastError('Incorrect backup code.\nPlease try again or click Enter 2fa token');
        this.setState({
          error: true,
        });
        return;
      }

      this.setState({
        isFetching: true,
      });
      await validate2FABackupCode(value, params?.user);
      this.setState({
        isFetching: false,
      });
      return;
    }

    if (value.length !== 6) {
      toastError('Incorrect token .\nPlease try again or click Enter backup code');
      this.setState({
        error: true,
      });
      return;
    }

    this.setState({
      isFetching: true,
    });
    await validate2FAToken(value, undefined, params?.user);
    this.setState({
      isFetching: false,
    });
  };
  handlePaste: (...args: Array<any>) => any = async () => {
    const value = await Clipboard.getString();
    this.setState({
      value,
    });
  };

  render(): any {
    const { isBackupCode, isFetching } = this.state;
    const {
      account: { error },
      navigation,
      validate2FATokenError,
    } = this.props;
    const title = isBackupCode ? 'Use Backup\nCode' : 'Authenticate';
    const subTitle = isBackupCode
      ? 'Please enter your 10 character backup\ncode to restore your account.'
      : 'Please enter the token from your\nAuthenticator application to login.';
    return (
      <ScreenWrapperContainer bgColor={colors.blackBlue}>
        <AuthNavbar
          onBack={() => {
            validate2FATokenError();
            navigation.goBack();
          }}
        />

        <Wrapper>
          <KeyboardScrollView keyboardShouldPersistTaps="always">
            <TopPadding />
            <TitleText>{title}</TitleText>
            <SubtitleText>{subTitle}</SubtitleText>
            <>
              <InputWrapper $error={error || this.state.error}>
                <TokenInput
                  validateOnChange={false}
                  autoCorrect={false}
                  keyboardType={isBackupCode ? 'default' : 'numeric'}
                  placeholder={isBackupCode ? 'ABCDE12345' : '000000'}
                  placeholderTextColor={colors.darkGray2}
                  onChangeText={(t) => this.handleChangeText(t)}
                  multiline={true}
                  numberOfLines={1}
                  value={this.state.value}
                />
                <IconWrapper onPress={this.handlePaste}>
                  <Icon size={16} type={REMIX} name={ICONS.RMX_CLIPBOARD} color={colors.offBlack2} />
                </IconWrapper>
              </InputWrapper>
            </>
            <ButtonLink onPress={this.toggleBackupCode}>
              <ButtonText>{`Enter ${isBackupCode ? '2FA Token instead' : 'backup code'}`}</ButtonText>
            </ButtonLink>
            <SubmitButton>
              <Button label="Submit" onPress={this.handleSubmit} isLoading={isFetching} type={PRIMARY_BUTTON} />
            </SubmitButton>
          </KeyboardScrollView>
        </Wrapper>
      </ScreenWrapperContainer>
    );
  }
}
