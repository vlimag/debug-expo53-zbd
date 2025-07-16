/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { PureComponent } from 'react';
import { ScrollView, Share, Linking, Platform, StyleSheet } from 'react-native';

// Components
import { GamertagDetails } from '../components/gamertag-details';
import { BottomActions } from '../components/bottom-actions';
import { TopPadding } from '../components/atoms/top-padding';
import { Icon } from '../components/icon';
import { NavBarContainer } from '../containers/nav-bar';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Utils
import { toastSuccess, toastInfo, toastError } from '../utils/toast';
import { saveToClipboard } from '../utils/clipboard';
import { alert } from '../utils/alert';
import { backHandler } from '../utils/backHandler';

// Constants
import { PEER_PAYMENT_KEYBOARD_TYPE } from '../constants/keyboard';
import { PLATFORM_ANDROID } from '../constants/platform';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { PAYMENTS_ROUTE } from '../constants/routes';
import { ICONS } from '../constants/icons';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockButton: {
    color: '#fff',
  },
});

type Props = {
  theme: Record<string, any>;
  route: Record<string, any>;
  account: Record<string, any>;
  navigation: Record<string, any>;
  setKeyboardKind: (...args: Array<any>) => any;
  fetchUserByGamertag: (...args: Array<any>) => any;
  showActionSheetWithOptions: (...args: Array<any>) => any;
  setPeerPaymentPageTitlePay: (...args: Array<any>) => any;
  setPeerPaymentPageTitleRequest: (...args: Array<any>) => any;
  setPeerPaymentSelectedUser: (...args: Array<any>) => any;
  fetchUserByGamertagInternal: (...args: Array<any>) => any;
  clearPeerPaymentSearch: (...args: Array<any>) => any;
};

type State = {
  userData: Record<string, any>;
  isLoading: boolean;
  isLoadingButtons: boolean;
};

export class UserDetailsScreen extends PureComponent<Props, State> {
  state: State = {
    userData: {},
    isLoading: true,
    isLoadingButtons: true,
  };

  async componentDidMount() {
    const {
      account: { data: userData },
      route: { params },
    } = this.props;
    const { data } = params;

    if (userData.username === data.username) {
      toastInfo('This is your own Gamertag!');
      this.goBack();
    } else {
      await this.fetchUserByGamertag(data.username);
    }

    if (Platform.OS === PLATFORM_ANDROID) {
      backHandler.addEventListener('hardwareBackPress', this.goBack);
    }
  }

  componentWillUnmount() {
    if (Platform.OS === PLATFORM_ANDROID) {
      backHandler.removeEventListener('hardwareBackPress', this.goBack);
    }
  }

  fetchUserByGamertag: (...args: Array<any>) => any = async (username: string) => {
    const { fetchUserByGamertag } = this.props;

    try {
      const userData = await fetchUserByGamertag(username);

      if (userData && userData[0] && Array.isArray(userData)) {
        this.setState(() => ({
          isLoading: false,
          userData: userData[0],
          isLoadingButtons: false,
        }));
      } else {
        alert({
          title: 'Cannot find Gamertag!',
          description: 'We could not find a user connected to this ZBD gamertag. Please try again.',
        });
        this.goBack();
      }
    } catch (error) {
      alert({
        title: 'Cannot find Gamertag!',
        description: 'We could not find a user connected to this ZBD gamertag. Please try again.',
      });
      this.goBack();
    }
  };
  goToRoute: (...args: Array<any>) => any = (route: string) => {
    const {
      navigation: { navigate },
      clearPeerPaymentSearch,
    } = this.props;
    clearPeerPaymentSearch();
    navigate(route);
  };
  handleShare: (...args: Array<any>) => any = async () => {
    const {
      isLoading,
      userData: { username = '' },
    } = this.state;

    if (isLoading) {
      return null;
    }

    const message = `You can find me on ZBD under "${username}", or directly at https://zbd.gg/${username}`;

    try {
      const result = await Share.share({
        message,
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
        } else {
          // shared
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
      }
    } catch (error) {
      toastError('Sharing did not work. Please try again.');
    }
  };
  handleCopy: (...args: Array<any>) => any = async () => {
    const {
      isLoading,
      userData: { username = '' },
    } = this.state;

    if (isLoading) {
      return null;
    }

    await saveToClipboard(username);
    toastSuccess(`Copied "${username}" gamertag to clipboard.`);
  };
  handleSelectedUserPay: (...args: Array<any>) => any = async () => {
    const {
      setKeyboardKind,
      setPeerPaymentSelectedUser,
      setPeerPaymentPageTitlePay,
      fetchUserByGamertagInternal,
      navigation: { navigate },
    } = this.props;
    const { userData } = this.state;
    this.setState(() => ({
      isLoadingButtons: true,
    }));

    try {
      const { id, userWalletId, image, name } = await fetchUserByGamertagInternal(userData.username);
      setPeerPaymentSelectedUser({
        id,
        userId: id,
        userWalletId,
        image,
        name,
        username: userData.username,
      });
    } catch (error) {
      toastError('Could not auto-select gamertag. Please search for user again.');
    }

    setPeerPaymentPageTitlePay();
    setKeyboardKind(PEER_PAYMENT_KEYBOARD_TYPE);
    navigate(PAYMENTS_ROUTE);
    setTimeout(() => {
      this.setState(() => ({
        isLoadingButtons: false,
      }));
    }, 1000);
  };
  triggerMoreOptions: (...args: Array<any>) => any = () => {
    const { theme, showActionSheetWithOptions } = this.props;

    const onPress = async (index: number) => {
      switch (index) {
        case 0:
          await this.handleCopy();
          break;

        case 1:
          await this.handleOpenBrowser();
          break;

        default:
          break;
      }
    };

    const config = {
      cancelButtonIndex: 3,
      destructiveButtonIndex: 3,
      title: 'More Options',
      destructiveColor: theme.colors.appearanceSettingsCancelIcon,
      options: ['Copy Gamertag', 'Open zbd.gg Webpage', 'Cancel'],
      icons: [
        <Icon key="copy" size={22} name={ICONS.COPY} color={theme.colors.appearanceSettingsIcon} />,
        <Icon key="globe" size={22} name={ICONS.GLOBE} color={theme.colors.appearanceSettingsIcon} />,
        <Icon key="ocatagon" size={22} name={ICONS.X_OCTAGON} color={theme.colors.appearanceSettingsCancelIcon} />,
      ],
    };
    showActionSheetWithOptions(config, onPress);
  };
  // This function is identical to "handleSelectedUserPay" above?
  handleSelectedUserRequest: (...args: Array<any>) => any = async () => {
    const {
      setKeyboardKind,
      setPeerPaymentSelectedUser,
      fetchUserByGamertagInternal,
      setPeerPaymentPageTitleRequest,
      navigation: { navigate },
    } = this.props;
    const { userData } = this.state;
    this.setState(() => ({
      isLoadingButtons: true,
    }));

    try {
      const { id, userWalletId, image, name } = await fetchUserByGamertagInternal(userData.username);
      setPeerPaymentSelectedUser({
        id,
        userId: id,
        userWalletId,
        image,
        name,
        username: userData.username,
      });
    } catch (error) {
      toastError('Could not auto-select gamertag. Please search for user again.');
    }

    setPeerPaymentPageTitleRequest();
    setKeyboardKind(PEER_PAYMENT_KEYBOARD_TYPE);
    navigate(PAYMENTS_ROUTE);
    setTimeout(() => {
      this.setState(() => ({
        isLoadingButtons: false,
      }));
    }, 1000);
  };
  goBack: (...args: Array<any>) => any = () => {
    const {
      navigation: { goBack },
      clearPeerPaymentSearch,
    } = this.props;
    clearPeerPaymentSearch();
    goBack();
    return true;
  };
  handleOpenBrowser: (...args: Array<any>) => any = async () => {
    const {
      userData: { username = '' },
    } = this.state;
    const zbdggURL = `https://zbd.gg/${username}`;
    const supported = await Linking.canOpenURL(zbdggURL);

    if (supported) {
      await Linking.openURL(zbdggURL);
    } else {
      alert({
        title: 'Cannot Open',
        description: "Not sure why, but ZBD can't open this URL in the browser. Please try again.",
      });
    }
  };

  render(): any {
    const { theme } = this.props;
    const {
      isLoading,
      isLoadingButtons,
      userData: { username = '', publicBio = '', image = '' },
    } = this.state;
    return (
      <ScreenWrapperContainer
        style={[
          styles.container,
          {
            backgroundColor: theme.colors.settingsBackground,
          },
        ]}
      >
        <NavBarContainer
          title={username}
          rightIconName={ICONS.SHARE}
          leftIconOnPress={this.handleShare}
          secRightIconName={ICONS.MORE_HORIZONTAL}
          secRightIconPress={this.triggerMoreOptions}
        />
        <ScrollView contentContainerStyle={styles.scrollView}>
          <TopPadding />
          <GamertagDetails
            name={`zbd.gg/${username}`}
            image={image}
            bio={publicBio}
            username={username}
            isLoading={isLoading}
          />
          <BottomActions
            isFixed
            hasTwoButtons
            isVertical={false}
            isTransparentBackground
            buttonTwoType={PRIMARY_BUTTON}
            buttonOneIsLoading={isLoadingButtons}
            buttonOneIsDisabled={isLoadingButtons}
            buttonTwoOnPress={this.handleSelectedUserPay}
            buttonTwoIcon={ICONS.CORNER_RIGHT_UP}
            buttonTwoIsLoading={isLoadingButtons}
            buttonTwoIsDisabled={isLoadingButtons}
            buttonTwoLabel="Pay"
            buttonOneLabel="Request"
            buttonOneType={PRIMARY_BUTTON}
            buttonOneIcon={ICONS.CORNER_RIGHT_DOWN}
            buttonOneOnPress={this.handleSelectedUserRequest}
          />
        </ScrollView>
      </ScreenWrapperContainer>
    );
  }
}
