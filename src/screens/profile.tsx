/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { ScrollView, ViewStyle, Linking } from 'react-native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';
import FastImage, { Source } from '@d11/react-native-fast-image';

// Components
import { ListItem } from '../components/list-item';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { PrimaryLabel } from '../components/atoms/styled-atoms/styled';
import { ProfilePic } from '../components/avatars/profile-picture';
import { AnimatedTouchable } from '../components/animated-touchable';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { Button } from '../components/atoms/button';
import { Spacer } from '../components/spacer';
import { ReferralBannerTwo } from '../components/referral-banner-two';

// Services
import { isToggleEnabled } from '../services/unleash';

// Utils
import { isEmptyObj } from '../utils/is-empty-obj';
import { goBack, navigate } from '../router/navigation-service';
import { saveToClipboard } from '../utils/clipboard';
import { alert } from '../utils/alert';

// Selectors
import { selectTheme } from '../selectors/theme';
import { selectAccount, selectIdVerified } from '../selectors/account';
import { selectWalletStateConfig } from '../selectors/wallet';

// Actions
import { fetchUser } from '../actions/user';
import { logout } from '../actions/logout';
import { fetchCurrencies, fetchSettings } from '../actions/settings';
import { clickSettingsMenuItem } from '../actions/pageview';

// Constants
import { BITSTAMP_TYPE } from '../constants/auth';
import { ICONS, REMIX } from '../constants/icons';
import { CONFIG_ENV } from '../config/env';
import { SIMPLE_MENU, SUPPORT_MENU, ACTIVITY_ROUTE, PASS_KYC_ROUTE } from '../constants/routes';
import { colors, spacing, typo, vars } from '../theme';

// Hooks
import { useScreen } from '../hooks/useScreen';
import { LIST_ITEM_SECONDARY } from '../constants/list-item';
import { PROFILE_SCREEN_WRAPPER_ID, SIGN_OUT_BTN_ID } from '../constants/tests';
import {
  bitstampSettings,
  supportSettingsRoutes,
  settingsRoutes,
  DRAWER_WIDTH_PERCENTAGE,
  CONDITIONAL_MENU_ITEMS,
  DISCORD_URL,
} from '../constants/settings';
import { LIGHT_THEME } from '../constants/themes';
import { RESTRICTED_FEATURES } from '../constants/compliance';
import { UNLEASH_EU_GO_LIVE } from '../constants/unleash';
import { LogoutReasons } from '../constants/analytics';
import { isAndroid } from '../constants/is-platform';

// Assets
import discord from '../assets/images/socials/discord-banner.png';
import topHeader from '../assets/images/profile-top-img.png';
import idVerificationBanner from '../assets/images/id-verification-banner.png';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { usePromptIdVerification } from '../hooks/use-prompt-id-verification';
import { selectIdVerification } from '../selectors/id-verification';
import { IdVerificationNavigationOriginEnum, VerificationState } from '../constants/id-verification';

const MainContainer = styled.View`
  padding: ${spacing.base * 3}px;
  background-color: ${({ theme }) => theme.colors.background8};
  border-radius: ${vars.borderRadius * 1.5}px;
  overflow: hidden;
  margin-top: ${spacing.base}px;
`;

const HeaderWrapper = styled.View`
  align-items: flex-end;
  flex-direction: row;
  margin-top: ${spacing.base}px;
`;

const scrollViewStyles: ViewStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  paddingTop: spacing.base,
  paddingHorizontal: spacing.base * 3,
  paddingBottom: spacing.base * 12,
};

const InnerTitleWrapper = styled.TouchableOpacity`
  align-items: center;
  flex-direction: row;
  margin-left: ${spacing.base * 1.5}px;
`;

const NameTitle = styled(PrimaryLabel)<{ $screenWidth: number }>`
  font-family: ${typo.main.whyteBold};
  font-size: ${typo.size.medium2}px;
  max-width: ${({ $screenWidth }) => ($screenWidth * DRAWER_WIDTH_PERCENTAGE) / 100 - 155}px;
`;

const TopImgWrapper = styled.View`
  overflow: hidden;
  position: absolute;
  top: 0;
  left: -1px;
  right: -1px;
`;

const BottomWrapper = styled.View`
  position: absolute;
  bottom: ${isAndroid ? 0 : spacing.base * 3}px;
  left: 0;
  width: 100%;
  align-items: center;
  justify-content: center;
  padding-top: ${spacing.base * 3}px;
`;

const DiscordWrapper = styled.View<{ $width: number }>`
  border-radius: 9px;
  overflow: hidden;
  width: ${({ $width }) => $width}px;
  height: ${({ $width }) => $width / 4.65}px;
`;

export const ProfileScreen = () => {
  const { screenWidth } = useScreen();
  const dispatch = useAppDispatch();
  const account = useSelector(selectAccount);
  const { data } = account;

  // Calculate dimensions based on screen width
  const DiscordImageWidth = screenWidth * 0.744;
  const TopImageWidth = screenWidth * 0.89;
  const idVerificationBannerWidth = screenWidth - spacing.base * 6;
  const { oauthType, username } = data;
  const theme = useSelector(selectTheme);
  const complianceConfig = useSelector(selectWalletStateConfig);
  const [isEuGoLiveEnabled, setIsEuGoLiveEnabled] = useState(false);
  const { promptIdVerification } = usePromptIdVerification();
  const isIdVerified = useSelector(selectIdVerified);
  const { status: verificationStatus } = useSelector(selectIdVerification);

  const canSeeKycBanner = promptIdVerification && !isIdVerified && verificationStatus !== VerificationState.Approved;

  const onIdVerificationClicked = useCallback(
    () => navigate(PASS_KYC_ROUTE, { navigationOrigin: IdVerificationNavigationOriginEnum.ProfileScreen }),
    []
  );

  const handleEuGoLive = useCallback(async () => {
    const isEuGoLiveEnabled = await isToggleEnabled(UNLEASH_EU_GO_LIVE);
    setIsEuGoLiveEnabled(isEuGoLiveEnabled);
  }, []);

  useEffect(() => {
    handleEuGoLive();
  }, []);

  useEffect(() => {
    if (isEuGoLiveEnabled) {
      settingsRoutes.forEach((item) => {
        if (
          item.label === 'Account' &&
          !item.routeParams.items.some((existingItem) => existingItem.label === CONDITIONAL_MENU_ITEMS.STATEMENTS.label)
        ) {
          item.routeParams.items.push(CONDITIONAL_MENU_ITEMS.STATEMENTS);
        }
      });
    }
  }, [isEuGoLiveEnabled]);

  useEffect(() => {
    if (complianceConfig[RESTRICTED_FEATURES.LNURL_LINK]) {
      settingsRoutes.forEach((item) => {
        if (
          item.label === 'Wallet' &&
          !item.routeParams.items.some(
            (existingItem) => existingItem.label === CONDITIONAL_MENU_ITEMS.LINKED_LIGHTNING_ADDRESS.label
          )
        ) {
          item.routeParams.items.unshift(CONDITIONAL_MENU_ITEMS.LINKED_LIGHTNING_ADDRESS);
        }
      });
    }
    if (
      complianceConfig[RESTRICTED_FEATURES.PUBLIC_PROFILE_PAGE] &&
      !settingsRoutes.some((existingItem) => existingItem.label === CONDITIONAL_MENU_ITEMS.PUBLIC_PROFILE_PAGE.label)
    ) {
      settingsRoutes.push(CONDITIONAL_MENU_ITEMS.PUBLIC_PROFILE_PAGE);
    }
  }, [complianceConfig]);

  const initialSetup = useCallback(async () => {
    if (isEmptyObj(data)) dispatch(fetchUser());
    dispatch(fetchCurrencies());
    dispatch(fetchSettings());
  }, []);

  useEffect(() => {
    initialSetup();
  }, [initialSetup]);

  const handleClickMenuItem = useCallback(
    (item) => {
      dispatch(clickSettingsMenuItem({ ...item, params: undefined }));
      item.onPress ? item.onPress() : navigate(item.route, item.params);
    },
    [dispatch]
  );

  const routes = useMemo(() => {
    const baseRoutes: Array<{
      iconName: string;
      iconType: string;
      label: string;
      keepDrawer: boolean;
      route: string;
      params?: {
        title: string;
        items: Array<{
          imageIcon?: {
            dark: Source;
            light: Source;
          };
          iconType?: string;
          iconName?: string;
          label?: string;
          route?: string;
          description?: string;
          redirect?: boolean;
          onPress?: () => void;
        }>;
      };
    }> = [
      {
        iconName: ICONS.RMX_SETTINGS,
        iconType: REMIX,
        label: 'Settings',
        keepDrawer: true,
        route: SIMPLE_MENU,
        params: {
          title: 'Settings',
          items: settingsRoutes,
        },
      },
      {
        iconName: ICONS.RMX_LIST_UNORDERED,
        iconType: REMIX,
        label: 'Transactions',
        keepDrawer: true,
        route: ACTIVITY_ROUTE,
      },
      {
        iconName: ICONS.RMX_SUPPORT,
        iconType: REMIX,
        label: 'Support',
        keepDrawer: true,
        route: SUPPORT_MENU,
        params: {
          title: 'Support',
          items: supportSettingsRoutes,
        },
      },
    ];

    return baseRoutes;
  }, [settingsRoutes, supportSettingsRoutes]);

  const profileToCopy = `${username}@zbd.gg`;

  const handleCopyToClipboard = useCallback(() => {
    saveToClipboard(profileToCopy, 'Copied to clipboard');
  }, [profileToCopy]);

  const handleLogout = () => {
    alert({
      title: 'Are You Sure?',
      description: 'You are about to log out of your ZEBEDEE account. Is that really what you wish to do?',
      options: {
        cancelable: true,
      },
      actions: [
        {
          text: 'Yes, Log Me Out',
          onPress: () => dispatch(logout({ signOutReason: LogoutReasons.ClickedSignOut })),
        },
        {
          text: 'Not Now',
        },
      ],
    });
  };

  const logoutButtonStyles = {
    backgroundColor: theme.type === LIGHT_THEME ? 'rgba(125, 132, 163, 0.30)' : colors.darkGray5,
    borderRadius: vars.borderRadius,
    marginBottom: spacing.base * 2,
    width: 109,
    height: 33,
    paddingHorizontal: 0,
    paddingVertical: 0,
  };

  return (
    <ScreenWrapperContainer
      testID={PROFILE_SCREEN_WRAPPER_ID}
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
      }}
    >
      <NavBarContainer
        title="My Profile"
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={goBack}
        leftIconColor={theme.colors.textPrimary}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <TopPadding />
      <ScrollView contentContainerStyle={{ ...scrollViewStyles, backgroundColor: theme.colors.background }}>
        <MainContainer>
          <TopImgWrapper>
            <FastImage source={topHeader} style={{ width: TopImageWidth, height: TopImageWidth / 6.95 }} />
          </TopImgWrapper>
          <HeaderWrapper>
            <ProfilePic />
            <InnerTitleWrapper onPress={handleCopyToClipboard}>
              <NameTitle $screenWidth={screenWidth} numberOfLines={1}>
                {username}
              </NameTitle>
            </InnerTitleWrapper>
          </HeaderWrapper>
          <Spacer verticalSpace={16} />
          {CONFIG_ENV.HAS_BITSTAMP_ACCESS && oauthType === BITSTAMP_TYPE && (
            <>
              <ListItem
                customBackground={theme.colors.background}
                type={LIST_ITEM_SECONDARY}
                wrapperStyles={{ paddingLeft: 0 }}
                isBitstamp
                {...bitstampSettings}
                onPress={() => handleClickMenuItem(bitstampSettings)}
              />
            </>
          )}
          {routes.map((item, index) => (
            <ListItem
              type={LIST_ITEM_SECONDARY}
              key={item.label}
              wrapperStyles={{ paddingLeft: 0 }}
              isLastItem={index === routes.length - 1}
              onPress={() => handleClickMenuItem(item)}
              {...item}
            />
          ))}
          <AnimatedTouchable
            style={{ width: '100%', marginTop: spacing.base * 2 }}
            activeOpacity={0.93}
            onPress={() => Linking.openURL(DISCORD_URL)}
          >
            <DiscordWrapper $width={DiscordImageWidth}>
              <FastImage source={discord} style={{ width: '100%', height: '100%' }} />
            </DiscordWrapper>
          </AnimatedTouchable>
        </MainContainer>
        {canSeeKycBanner && (
          <AnimatedTouchable onPress={onIdVerificationClicked}>
            <FastImage
              source={idVerificationBanner}
              style={{
                width: idVerificationBannerWidth,
                height: idVerificationBannerWidth / 4.47,
                marginVertical: spacing.base * 2,
              }}
            />
          </AnimatedTouchable>
        )}
        <ReferralBannerTwo pressable styles={{ marginTop: spacing.base * 2 }} />
      </ScrollView>
      <BottomWrapper>
        <Button
          testID={SIGN_OUT_BTN_ID}
          accessibilityLabel={SIGN_OUT_BTN_ID}
          style={logoutButtonStyles}
          labelStyles={{ fontSize: 14, color: theme.colors.textPrimary }}
          label="Sign Out"
          onPress={handleLogout}
        />
      </BottomWrapper>
    </ScreenWrapperContainer>
  );
};
