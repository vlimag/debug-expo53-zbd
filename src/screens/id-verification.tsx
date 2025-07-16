/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { PureComponent } from 'react';
import styled from 'styled-components/native';
import { isToggleEnabled } from '@ops/zbd-unleash-client';
import { View, Text, StyleSheet } from 'react-native';

// Components
import { BitnobActions } from '../components/id-verification/bitnob-actions';
import { SectionTitle } from '../components/section-title';
import { Button } from '../components/atoms/button';
import IdVerificationButton from '../components/id-verification-button';

// Utils
import { toastInfo } from '../utils/toast';
import { alert } from '../utils/alert';
import { goBack, navigate } from '../router/navigation-service';

// Constants
import { WEB_VIEW_ROUTE } from '../constants/routes';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { BITSTAMP_TYPE } from '../constants/auth';
import { typo, spacing } from '../theme';
import {
  POLL_STATUS_INTERVAL,
  USER_VERIFICATION_STATUS_REJECTED,
  USER_VERIFICATION_STATUS_APPROVED,
  USER_VERIFICATION_STATUS_PROCESSING,
} from '../constants/id-verification';
import { NIGERIA_CODE } from '../constants/location';
import { UNLEASH_BITNOB, UNLEASH_ID_VERIFICATION } from '../constants/unleash';
import { CONTACT_SUPPORT_LINK } from '../constants/app-links';

// Assets
import verification from '../assets/images/icons/verification.png';

// Types
import type { IdVerificationFinishType } from '../types/id-verification/id-verification';
import { backHandler } from '../utils/backHandler';

const styles = StyleSheet.create({
  emailAddressVerificationWrapper: {
    position: 'relative',
  },
  verifiedText: {
    top: 6,
    right: 0,
    fontSize: 12,
    opacity: 0.75,
    letterSpacing: typo.letterSpacing.loose,
    position: 'absolute',
    paddingTop: spacing.base,
    paddingBottom: spacing.base,
    fontFamily: typo.main.semiBold,
    paddingHorizontal: 3 * spacing.base,
  },
  verifyTriggerWrapper: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  idVerificationWrapper: {
    paddingTop: 2 * spacing.base,
    paddingBottom: 4 * spacing.base,
    paddingHorizontal: 3 * spacing.base,
  },
  idVerificationText: {
    fontSize: typo.size.regular,
    fontFamily: typo.main.regular,
    lineHeight: 1.6 * typo.size.regular,
    textAlign: 'center',
  },
});
const DisabledText = styled.Text`
  text-align: center;
  margin-top: 15px;
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
`;

type Props = {
  verifyMeLocation: string;
  theme: Record<string, any>;
  account: Record<string, any>;
  navigation: Record<string, any>;
  idVerification: Record<string, any>;
  patchUser: (...args: Array<any>) => any;
  fetchUser: (...args: Array<any>) => any;
  resetIdVerification: (...args: Array<any>) => any;
  fetchIdVerificationStatus: (...args: Array<any>) => any;
  fetchIdVerificationProvider: (...args: Array<any>) => any;
  setIdVerificationPassbaseProcessing: (...args: Array<any>) => any;
  overridingStyles?: Record<string, any>;
  isBodyTextHidden: boolean | null | undefined;
  isSectionTitleHidden: boolean | null | undefined;
};

type State = {
  name: string;
  email: string;
  hasChanged: boolean;
  isBitnobEnabled: boolean;
  isIdVerificationDisabled: boolean;
};
const ContactSupport = styled.Text`
  text-decoration: underline;
  text-decoration-color: ${({ theme }) => theme.colors.textPrimary};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
`;

export class IdVerificationBox extends PureComponent<Props, State> {
  verificationPoll: number | null | undefined;

  constructor(props: Props) {
    super(props);
    const {
      account: { data: accountData },
    } = props;
    this.state = {
      hasChanged: false,
      isBitnobEnabled: false,
      isIdVerificationDisabled: false,
      name: accountData.name || '',
      email: accountData.email || '',
    };
  }

  init = async () => {
    const isBitnobEnabled = await isToggleEnabled(UNLEASH_BITNOB);
    this.setState({
      isBitnobEnabled: isBitnobEnabled as boolean,
    });
    const isIdVerificationDisabled = await isToggleEnabled(UNLEASH_ID_VERIFICATION);
    this.setState({
      isIdVerificationDisabled: isIdVerificationDisabled as boolean,
    });
  };

  componentDidMount() {
    const {
      fetchUser,
      fetchIdVerificationStatus,
      idVerification: { status },
      fetchIdVerificationProvider,
      account: {
        data: { isEmailVerified },
      },
    } = this.props;
    fetchIdVerificationProvider();
    fetchIdVerificationStatus();
    this.init();

    if (isEmailVerified && status === USER_VERIFICATION_STATUS_PROCESSING) {
      this.pollVerificationStatus();
    }

    fetchUser();
    backHandler.addEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  componentWillUnmount() {
    backHandler.removeEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
    this.clearVerificationPoll();
  }

  onBackButtonPressAndroid = () => {
    goBack();
    return true;
  };
  handleChangeText: (...args: Array<any>) => any = (type: string, value: string) =>
    // @ts-ignore
    this.setState(() => ({
      [type]: value,
      hasChanged: true,
    }));
  goToContactSupport: (...args: Array<any>) => any = () => {
    navigate(WEB_VIEW_ROUTE, {
      uri: CONTACT_SUPPORT_LINK,
    });
  };
  pollVerificationStatus: (...args: Array<any>) => any = () => {
    const { fetchIdVerificationStatus } = this.props;
    fetchIdVerificationStatus();
    this.verificationPoll = setInterval(this.handlePollIdVerificationStatus, POLL_STATUS_INTERVAL);
  };
  handlePollIdVerificationStatus: (...args: Array<any>) => any = () => {
    const {
      fetchIdVerificationStatus,
      idVerification: { status, error },
      fetchUser,
    } = this.props;
    fetchIdVerificationStatus();

    if ((status && status !== USER_VERIFICATION_STATUS_PROCESSING) || (error && error.message)) {
      this.clearVerificationPoll();
      fetchUser();
    }
  };
  clearVerificationPoll: (...args: Array<any>) => any = () => {
    if (this.verificationPoll) {
      clearInterval(this.verificationPoll);
      this.verificationPoll = null;
    }
  };
  handlePassbaseIdVerificationFinish: (...args: Array<any>) => any = async ({
    identityAccessKey,
  }: IdVerificationFinishType) => {
    const { fetchUser, setIdVerificationPassbaseProcessing } = this.props;
    await setIdVerificationPassbaseProcessing(identityAccessKey);
    await fetchUser();
    this.pollVerificationStatus();
    alert({
      title: 'Success!',
      description:
        'Your verification is now in progress. We will notify you shortly in the app and over email. You may still use the app while verification is processing.',
    });
  };
  handlePassbaseIdVerificationCancel: (...args: Array<any>) => any = () => {
    toastInfo('You have cancelled the ID verification process.');
  };
  renderIdVerificationButton: (...args: Array<any>) => any = () => {
    const { overridingStyles: { passbaseButton } = {}, verifyMeLocation } = this.props;
    return (
      <IdVerificationButton
        verifyMeLocation={verifyMeLocation}
        onFinish={this.handlePassbaseIdVerificationFinish}
        onCancel={this.handlePassbaseIdVerificationCancel}
        styles={passbaseButton}
        image={verification}
      />
    );
  };
  render = () => {
    const {
      theme,
      idVerification: { status, localIsProcessing, hitMaxAttempts },
      account: {
        data: { oauthType, isIdVerified, isEmailVerified },
      },
      isBodyTextHidden,
      isSectionTitleHidden,
      overridingStyles = {},
    } = this.props;
    let bodyText = 'Please verify your email address above before starting your ID Verification process.';

    if (isEmailVerified) {
      bodyText =
        isIdVerified || status === USER_VERIFICATION_STATUS_APPROVED
          ? 'Your ID was successfully verified!'
          : hitMaxAttempts
          ? 'After multiple attempts, we were unable to verify your identity.'
          : 'Complete your ID Verification below to get full access and increase transaction limits.';
    }

    const isRejected = status === USER_VERIFICATION_STATUS_REJECTED;
    const isProcessing = status === USER_VERIFICATION_STATUS_PROCESSING;

    if (isRejected) {
      bodyText = 'Complete your ID Verifcation below to get full access and increase transaction limits.';
    }

    // Bitstamp User
    if (oauthType === BITSTAMP_TYPE) {
      return (
        <>
          <View style={[styles.emailAddressVerificationWrapper, overridingStyles.emailAddressVerificationWrapper]}>
            {!isSectionTitleHidden && <SectionTitle label="Identity Verification" />}
            <Text
              style={[
                styles.verifiedText,
                {
                  color: theme.colors.emailVerificationValid,
                },
                overridingStyles.verifiedText,
              ]}
            >
              Verified
            </Text>
          </View>
          <View
            style={[
              styles.idVerificationWrapper,
              {
                backgroundColor: theme.colors.textInputBackground,
              },
              overridingStyles.idVerificationWrapper,
            ]}
          >
            <Text
              style={[
                styles.idVerificationText,
                {
                  color:
                    !isIdVerified || status !== USER_VERIFICATION_STATUS_APPROVED
                      ? theme.colors.textInputPlaceholder
                      : theme.colors.textInputText,
                },
                overridingStyles.idVerificationWrapper,
              ]}
            >
              Identify verified through Bitstamp.
            </Text>
          </View>
        </>
      );
    }

    // TODO - refactor this whole screen
    if (hitMaxAttempts) {
      return (
        <>
          <View style={[styles.emailAddressVerificationWrapper, overridingStyles.emailAddressVerificationWrapper]}>
            {!isSectionTitleHidden && <SectionTitle label="Identity Verification" />}
            <View
              style={[
                styles.idVerificationWrapper,
                {
                  backgroundColor: theme.colors.textInputBackground,
                },
                overridingStyles.idVerificationWrapper,
              ]}
            >
              <Text
                style={[
                  styles.idVerificationText,
                  {
                    color: theme.colors.textInputText,
                  },
                ]}
              >
                {bodyText} Please <ContactSupport onPress={this.goToContactSupport}>contact support.</ContactSupport>
              </Text>
            </View>
          </View>
        </>
      );
    }

    return (
      <>
        <View style={[styles.emailAddressVerificationWrapper, overridingStyles.emailAddressVerificationWrapper]}>
          {!isSectionTitleHidden && <SectionTitle label="Identity Verification" />}
          {(isIdVerified || status === USER_VERIFICATION_STATUS_APPROVED) && (
            <Text
              style={[
                styles.verifiedText,
                {
                  color: theme.colors.emailVerificationValid,
                },
              ]}
            >
              Verified
            </Text>
          )}
          {isRejected && (
            <Text
              style={[
                styles.verifiedText,
                {
                  color: theme.colors.emailVerificationInvalid,
                },
              ]}
            >
              Rejected
            </Text>
          )}
        </View>
        <View
          style={[
            styles.idVerificationWrapper,
            {
              backgroundColor: theme.colors.textInputBackground,
            },
            overridingStyles.idVerificationWrapper,
          ]}
        >
          {this.state.isIdVerificationDisabled ? (
            <DisabledText>ID verification currently disabled</DisabledText>
          ) : (
            <>
              {isRejected && (
                <Text
                  style={[
                    styles.idVerificationText,
                    {
                      color:
                        isIdVerified || status === USER_VERIFICATION_STATUS_APPROVED
                          ? theme.colors.textInputPlaceholder
                          : theme.colors.textInputText,
                    },
                    overridingStyles.idVerificationText,
                  ]}
                >
                  {'We were unable to verify your identity.\nPlease '}
                  <ContactSupport onPress={this.goToContactSupport}>contact support.</ContactSupport>
                </Text>
              )}
              {!isBodyTextHidden && (
                <Text
                  style={[
                    styles.idVerificationText,
                    {
                      color:
                        isIdVerified || status === USER_VERIFICATION_STATUS_APPROVED
                          ? theme.colors.textInputPlaceholder
                          : theme.colors.textInputText,
                    },
                    overridingStyles.idVerificationText,
                  ]}
                >
                  {bodyText}
                </Text>
              )}
              {isProcessing || localIsProcessing ? (
                <Button
                  wrapperStyles={{
                    marginTop: 12,
                  }}
                  label="Pending"
                  isDisabled
                  type={PRIMARY_BUTTON}
                />
              ) : (
                isEmailVerified &&
                !isIdVerified &&
                !isProcessing &&
                !localIsProcessing &&
                status !== USER_VERIFICATION_STATUS_APPROVED && (
                  <>
                    {this.props.account.deviceLocation === NIGERIA_CODE && this.state.isBitnobEnabled && (
                      <BitnobActions
                        orBG={theme.colors.textInputBackground}
                        wrapperStyles={{
                          marginTop: spacing.base,
                          marginBottom: spacing.base * 2,
                        }}
                        hidePassbase
                      />
                    )}
                    {this.renderIdVerificationButton()}
                  </>
                )
              )}
            </>
          )}
        </View>
      </>
    );
  };
}
