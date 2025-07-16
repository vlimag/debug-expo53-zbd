/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import {
  View,
  Text,
  Image,
  Platform,
  StyleSheet,
  TouchableOpacity,
  ImageSourcePropType,
  TextStyle,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Constants from 'expo-constants';
import styled from 'styled-components/native';

// Components
import { Icon } from './icon';
import { ActivityButton } from './nav-bar/activity';
import { ProfilePic } from './avatars/profile-picture';
import { AnimatedTouchable } from './animated-touchable';

// Utils
import { goBack } from '../router/navigation-service';

// Constants
import { colors, spacing, typo } from '../theme';
import { LIGHT_THEME } from '../constants/themes';
import { ICONS } from '../constants/icons';
import { PLATFORM_IOS } from '../constants/platform';
import { NAVBAR_WRAPPER_ID, NAVBAR_WRAPPER_OPEN_DRAWER } from '../constants/tests';

// Assets
import bitstampBInverseLogo from '../assets/images/integrations/bitstamp-b-inverse.png';
import bitstampBLogo from '../assets/images/integrations/bitstamp-b.png';

const TOP_IOS = Platform.OS === PLATFORM_IOS ? Constants.statusBarHeight - 20 : 0;
const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    paddingLeft: 25,
    paddingRight: 25,
    paddingTop: 14 + TOP_IOS,
    height: 70 + TOP_IOS,
    borderBottomWidth: 1,
    flexDirection: 'row',
    opacity: 0.97,
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 200,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightWrapper: {
    alignItems: 'flex-end',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  iosArrowBack: {
    marginLeft: -8,
    paddingRight: 7,
  },
  rightIconWrapper: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  },
  secIconWrapper: {},
  titleWrapper: {
    flex: 1,
    flexWrap: 'nowrap',
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    flexWrap: 'nowrap',
    fontSize: 18,
    fontFamily: typo.main.whyteBold,
  },
  customTitle: {
    flexDirection: 'row',
    width: 200,
    alignItems: 'center',
    marginLeft: spacing.base * 2,
  },
  circledIcon: {
    padding: 7,
    marginRight: -5,
    marginLeft: 10,
    borderRadius: 500,
  },
  shadowCircle: {
    padding: 7,
    marginRight: -5,
    borderRadius: 30,
  },
  zebTitle: {
    height: 22,
    width: 75,
  },
  bitstampTitle: {
    height: 22,
    width: 16,
    marginLeft: -7,
    marginRight: 10,
  },
  bitstampTitleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  hasPendingActions: {
    top: 0,
    right: -1,
    width: 10,
    height: 10,
    borderRadius: 4,
    position: 'absolute',
  },
  headerLogo: {
    width: 30,
    height: 30,
  },
});
const OuterCircle = styled.View`
  background-color: ${({ theme }) => theme.colors.tabBackground};
  height: 36px;
  width: 36px;
  margin-left: -16px;
  border-radius: 30px;
  align-items: center;
  justify-content: center;
`;

const AvatarWrapper = styled.View`
  border-radius: 20px;
  width: 32px;
  height: 32px;
  background-color: ${colors.offBlack7};
`;

type NavBarProps = {
  theme: Record<string, any>;
  account: Record<string, any>;
  title?: string;
  leftIconName?: string;
  leftIconSize?: number;
  leftLabelStyle?: TextStyle;
  rightIconSize?: number;
  leftIconColor?: string;
  rightIconName?: string;
  rightIconColor?: string;
  leftIconOnPress?: (...args: Array<any>) => any;
  rightIconType?: string;
  rightIconOnPress?: (...args: Array<any>) => any;
  isAddIconShadows?: (...args: Array<any>) => any;
  iosBackButtonSize?: number;
  leftIconTestID?: string;
  titleColor?: string;
  logo?: ImageSourcePropType;
  iosBackButtonColor?: string;
  iosLeftBtnID?: string;
  rightIconTestID?: string;
  secRightIconName?: string;
  secRightIconType?: string;
  hasPendingActions?: boolean;
  renderCenterComponent?: any;
  secRightIconPress?: (...args: Array<any>) => any;
  iosShowBackButton?: boolean;
  navbarWrapperStyles?: Record<string, any>;
  isAndroidCloseButton?: boolean;
  customIOSBackAction?: (...args: Array<any>) => any;
  isTransparentBackground?: boolean;
  RightComp?: () => React.ReactNode;
  nextToTitle?: boolean;
  showActivityButton?: boolean;
  animated?: boolean;
};

export const NavBar = (props: NavBarProps) => {
  const isIOS = Platform.OS === PLATFORM_IOS;
  const {
    logo,
    theme,
    leftIconName,
    leftIconColor,
    leftIconTestID,
    leftLabelStyle = {},
    leftIconOnPress,
    isAddIconShadows,
    leftIconSize = 26,
    isTransparentBackground,
    rightIconName,
    rightIconColor,
    rightIconTestID,
    rightIconOnPress,
    hasPendingActions,
    rightIconSize = 26,
    secRightIconName,
    secRightIconType,
    rightIconType,
    secRightIconPress,
    iosBackButtonColor,
    iosBackButtonSize = 24,
    customIOSBackAction,
    title,
    iosLeftBtnID = '',
    titleColor,
    animated = false,
    iosShowBackButton,
    navbarWrapperStyles,
    renderCenterComponent,
    RightComp,
    nextToTitle,
    showActivityButton,
  } = props;

  const leftIconStyles = [
    isTransparentBackground && isAddIconShadows && styles.shadowCircle,
    isTransparentBackground &&
      isAddIconShadows && {
        backgroundColor: theme.colors.navbarLeftIconShadowBackground,
      },
  ];

  const renderLeftIcon: () => any = () => {
    return (
      <AnimatedTouchable
        hitSlop={{
          top: 10,
          left: 10,
          right: 10,
          bottom: 10,
        }}
        onPress={leftIconOnPress}
        testID={leftIconTestID}
        style={{ ...leftIconStyles, marginRight: 5 }}
      >
        <Icon
          name={leftIconName}
          color={leftIconColor ?? (theme.type === LIGHT_THEME ? colors.offBlack : colors.white)}
          size={leftIconSize}
        />
      </AnimatedTouchable>
    );
  };

  const renderBackiOSButton: () => any = () => {
    const onPress = () => (customIOSBackAction ? customIOSBackAction() : goBack());

    return (
      <AnimatedTouchable
        testID={iosLeftBtnID}
        hitSlop={{
          top: 10,
          left: 10,
          right: 10,
          bottom: 10,
        }}
        onPress={onPress}
        style={styles.iosArrowBack}
      >
        <Icon
          name={ICONS.ARROW_LEFT}
          color={iosBackButtonColor || theme.colors.navbarIOSBackButtonIcon}
          size={iosBackButtonSize}
        />
      </AnimatedTouchable>
    );
  };

  const renderRightIcon: () => any = () => {
    const hasCloseIcon = rightIconName === ICONS.CLOSE;
    const iconSize = hasCloseIcon ? 22 : rightIconSize;
    const iconColor = rightIconColor ? rightIconColor : theme.colors.navbarCircledIcon;
    return (
      <View style={styles.rightIconWrapper}>
        {secRightIconName && (
          <AnimatedTouchable
            hitSlop={{
              top: 10,
              left: 10,
              right: 10,
              bottom: 10,
            }}
            onPress={secRightIconPress}
            testID={'cameraId'}
          >
            <Icon name={secRightIconName} type={secRightIconType} color={iconColor} size={iconSize} />
            {/* If it has pending actions and if the icon is the notification bell,
          which is currently only used on the wallet screen on the top right */}
            {hasPendingActions && secRightIconName === ICONS.RMX_NOTIFICATION && (
              <View
                style={[
                  styles.hasPendingActions,
                  {
                    backgroundColor: colors.magicBlue,
                  },
                ]}
              />
            )}
          </AnimatedTouchable>
        )}
        {rightIconName && (
          <AnimatedTouchable
            hitSlop={{
              top: 10,
              left: 10,
              right: 10,
              bottom: 10,
            }}
            onPress={rightIconOnPress}
            testID={rightIconTestID}
            style={[
              secRightIconName && {
                marginLeft: 16,
              },
              hasCloseIcon && styles.circledIcon,
              hasCloseIcon && {
                backgroundColor: theme.colors.navbarCircledIconBackground,
              },
              isTransparentBackground && isAddIconShadows && styles.shadowCircle,
              isTransparentBackground &&
                isAddIconShadows && {
                  backgroundColor: theme.colors.navbarLeftIconShadowBackground,
                },
            ]}
          >
            <>
              <Icon name={rightIconName} color={iconColor} size={iconSize} type={rightIconType} />
            </>
          </AnimatedTouchable>
        )}
      </View>
    );
  };

  const renderTitle: () => any = () => {
    if (title === 'Z') {
      return (
        <TouchableOpacity
          activeOpacity={1}
          onPress={leftIconOnPress}
          testID={NAVBAR_WRAPPER_OPEN_DRAWER}
          accessibilityLabel={NAVBAR_WRAPPER_OPEN_DRAWER}
          style={{ ...styles.customTitle, ...leftLabelStyle }}
          hitSlop={{
            top: 15,
            left: 20,
            right: 20,
            bottom: 15,
          }}
        >
          <OuterCircle>
            <AvatarWrapper>
              <ProfilePic disabled size={32} />
            </AvatarWrapper>
          </OuterCircle>
        </TouchableOpacity>
      );
    }

    // Custom setup for Bitstamp branding of Navbar
    if (String(title).startsWith('Bitstamp:')) {
      const image = theme.type === LIGHT_THEME ? bitstampBLogo : bitstampBInverseLogo;
      return (
        <View style={styles.bitstampTitleWrapper}>
          <Image source={image} style={styles.bitstampTitle} />
          <Text
            style={[
              styles.title,
              {
                color: theme.colors.navbarTitle,
              },
            ]}
          >
            {String(title).split('Bitstamp:')[1]}
          </Text>
        </View>
      );
    }

    return (
      <TouchableOpacity activeOpacity={1} style={styles.titleWrapper} onPress={leftIconOnPress}>
        <Text
          numberOfLines={1}
          style={[
            styles.title,
            {
              color: titleColor ? titleColor : theme.colors.navbarTitle,
            },
          ]}
        >
          {title}
        </Text>
        {logo && <Image source={logo} style={styles.headerLogo} resizeMode="contain" />}
        {nextToTitle && RightComp ? <RightComp /> : null}
      </TouchableOpacity>
    );
  };

  const renderLeft: () => any = () => {
    return (
      <View style={{ ...styles.leftWrapper, flex: renderCenterComponent ? 0 : 1 }}>
        {iosShowBackButton && isIOS && renderBackiOSButton()}
        {!!leftIconName && renderLeftIcon()}
        {(!!title || !!logo) && renderTitle()}
      </View>
    );
  };

  const renderRight: () => any = () => <View style={styles.rightWrapper}>{renderRightIcon()}</View>;

  const wrapperStyles = [
    styles.wrapper,
    {
      backgroundColor: theme.colors.background,
      borderBottomColor: theme.colors.navbarBorderBottom,
    },
    isTransparentBackground && {
      backgroundColor: 'transparent',
      borderBottomColor: 'transparent',
    },
    navbarWrapperStyles,
    {
      justifyContent: 'space-between',
    },
  ];
  const hasCloseIcon = rightIconName === ICONS.CLOSE;

  return (
    <Animated.View entering={animated ? FadeIn : null} style={wrapperStyles} testID={NAVBAR_WRAPPER_ID}>
      {renderLeft()}
      {!renderCenterComponent ? null : renderCenterComponent()}
      {showActivityButton && <ActivityButton />}
      {!nextToTitle && RightComp ? <RightComp /> : null}
      {!(isIOS && hasCloseIcon && iosShowBackButton) && renderRight()}
    </Animated.View>
  );
};
