/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { PureComponent } from 'react';
import { ScrollView, View, Text, Image, StyleSheet, ActivityIndicator } from 'react-native';
import { SECONDARY_BUTTON, PRIMARY_BUTTON } from '../constants/buttons';
import { TWO_FACTOR_AUTH_VERIFY_ROUTE } from '../constants/routes';
import { BottomActions } from '../components/bottom-actions';
import { NavBarContainer } from '../containers/nav-bar';
import { colors, spacing, vars, typo } from '../theme';
import { saveToClipboard } from '../utils/clipboard';
import { toastSuccess } from '../utils/toast';
import { ICONS } from '../constants/icons';
import { goBack } from '../router/navigation-service';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';
import { backHandler } from '../utils/backHandler';

const PAGE_TITLE = 'Two-Factor';
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  content: {
    alignItems: 'center',
    paddingBottom: 5 * spacing.base,
  },
  qrCodeWrapper: {
    display: 'flex',
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrCodeLoaderWrapper: {
    width: 180,
    height: 180,
    borderWidth: 1,
    display: 'flex',
    marginVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: vars.borderRadius,
  },
  qrCodeImage: {
    width: 180,
    height: 180,
    borderWidth: 1,
    borderRadius: vars.borderRadius,
  },
  instructionsWrapper: {
    paddingBottom: 10,
  },
  instructionsText: {
    width: 260,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    fontFamily: typo.main.medium,
  },
  keyWrapper: {
    flex: 1,
    width: '100%',
    marginTop: 10,
    display: 'flex',
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderTopWidth: vars.borderWidth,
    borderBottomWidth: vars.borderWidth,
  },
  keyText: {
    fontSize: 26,
    fontFamily: typo.main.semiBold,
  },
});

type Props = {
  theme: Record<string, any>;
  account: Record<string, any>;
  dataUrl: string;
  totpKey: string;
  navigation: Record<string, any>;
  createTwoFactorAuth: (...args: Array<any>) => any;
};

export class TwoFactorAuthScreen extends PureComponent<Props> {
  async componentDidMount() {
    const { createTwoFactorAuth } = this.props;
    await createTwoFactorAuth();
    backHandler.addEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  async componentWillUnmount() {
    backHandler.removeEventListener('hardwareBackPress', this.onBackButtonPressAndroid);
  }

  onBackButtonPressAndroid = () => {
    goBack();
    return true;
  };
  copyToClipboard: (...args: Array<any>) => any = async () => {
    const { totpKey } = this.props;
    await saveToClipboard(totpKey);
    toastSuccess('Copied to clipboard.');
  };
  goToRoute: (...args: Array<any>) => any = (route: string) => {
    const {
      navigation: { navigate },
    } = this.props;
    navigate(route);
  };
  close: (...args: Array<any>) => any = () => goBack();

  render(): any {
    const { dataUrl, totpKey, theme } = this.props;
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
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              backgroundColor: theme.colors.twoFABackground,
            },
          ]}
        >
          <TopPadding />
          {dataUrl === '' ? (
            <View
              style={[
                styles.qrCodeLoaderWrapper,
                {
                  borderColor: theme.colors.twoFAqrCodeLoaderBorder,
                  backgroundColor: theme.colors.twoFAqrCodeLoaderBackground,
                },
              ]}
            >
              <ActivityIndicator color={theme.colors.twoFAqrCodeLoader} size={40} />
            </View>
          ) : (
            <View style={styles.qrCodeWrapper}>
              <Image
                source={{
                  uri: dataUrl,
                }}
                style={[
                  styles.qrCodeImage,
                  {
                    borderColor: theme.colors.twoFAqrCodeLoaderBorder,
                  },
                ]}
              />
            </View>
          )}
          <View style={styles.instructionsWrapper}>
            <Text
              style={[
                styles.instructionsText,
                {
                  color: theme.colors.twoFAInstructionsText,
                },
              ]}
            >
              Scan QR Code above with an Authenticator app to continue.
              {'\n\n'}
              You can manually enter the code below as well.
            </Text>
          </View>
          {totpKey === '' ? (
            <View
              style={[
                styles.keyWrapper,
                {
                  backgroundColor: theme.colors.twoFACodeDisplayBackground,
                  borderTopColor: theme.colors.twoFACodeDisplayBorder,
                  borderBottomColor: theme.colors.twoFACodeDisplayBorder,
                },
              ]}
            >
              <ActivityIndicator size={36} color={colors.magicBlue} />
            </View>
          ) : (
            <View
              style={[
                styles.keyWrapper,
                {
                  backgroundColor: theme.colors.twoFACodeDisplayBackground,
                  borderTopColor: theme.colors.twoFACodeDisplayBorder,
                  borderBottomColor: theme.colors.twoFACodeDisplayBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.keyText,
                  {
                    color: theme.colors.twoFACodeDisplayText,
                  },
                ]}
              >
                {totpKey}
              </Text>
            </View>
          )}
        </ScrollView>
        <BottomActions
          isFixed
          isVertical
          hasTwoButtons
          buttonTwoType={SECONDARY_BUTTON}
          buttonTwoOnPress={this.copyToClipboard}
          buttonTwoLabel="Copy To Clipboard"
          buttonTwoIcon={ICONS.CLIPBOARD}
          buttonOneLabel="Next"
          buttonOneType={PRIMARY_BUTTON}
          buttonOneIcon={ICONS.CHECK_CIRCLE}
          buttonOneOnPress={() => this.goToRoute(TWO_FACTOR_AUTH_VERIFY_ROUTE)}
        />
      </ScreenWrapperContainer>
    );
  }
}
