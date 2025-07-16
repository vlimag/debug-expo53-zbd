/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';
import styled, { useTheme } from 'styled-components/native';
import { Animated, Image, Linking, View, ScrollView } from 'react-native';
import React, { useCallback, useMemo, useEffect, useRef, memo, ReactNode } from 'react';
import { animated, useSpringRef, useTrail } from '@react-spring/native';
import Intercom, { IntercomContent } from '@intercom/intercom-react-native';

// Components
import { Icon } from '../../components/icon';
import { NavBarContainer } from '../../containers/nav-bar';
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { TopPadding } from '../../components/atoms/top-padding';
import { AnimatedTouchable } from '../../components/animated-touchable';
import { SdkLinKMessage } from '../../components/sdk-link-message';
import { AddressSheet } from '../../components/bottom-sheets/address';
import { CustomOffersModal } from '../../components/earn/custom-offers/custom-offers-modal';
import { BuyBitcoinAnimatedButton } from '../../components/atoms/buttons/buy-bitcoin-button';
import { AdgateInstantModal } from '../../components/earn/adgate/instant-payment-modal';
import { RefreshControlWrapper } from '../../components/refresh-control';
import { PrimaryLabel } from '../../components/atoms/styled-atoms/styled';
import { RenderDevEnv } from '../../components/developer-helpers/app-variant';
import { LnAddrComp } from '../../components/wallet/ln-addr';
import { CardText, CardTextWrapper, CardTitle, SmallCard } from '../../components/wallet/styled';
import { WalletNotificationsZone } from '../../components/wallet/wallet-notifications-zone';
import { AppLovinMrecBanner } from '../../components/earn/applovin/applovin-mrec-banner';
import { SpendLockModal } from '../../components/wallet/spend-lock-modal';
import { ToolsComp } from '../../components/wallet/tools';

// Hooks
import { useLearnSection } from '../../hooks/useLearnSection';
import { useAds } from '../../hooks/query/useAds';
import { useLaunchDataAuth } from '../../hooks/query/useLaunchDataAuth';
import { useAppDispatch } from '../../hooks/redux';
import { useSpendLock } from '../../hooks/use-spend-lock';

// Selectors
import {
  selectIsFetchingWallet,
  selectPreferredCurrencyBalance,
  selectPreferredCurrencyISOCode,
  selectWallet,
  selectWalletStateConfig,
} from '../../selectors/wallet';
import { selectIsFromOnboarding } from '../../selectors/appSetting';
import { selectAccount, selectUsernameCompliant } from '../../selectors/account';
import { selectHasFetchedWallet, selectHasRenderedScreen } from '../../selectors/events';
import { selectSettings } from '../../selectors/settings';
import { selectFiatBTCUSD } from '../../selectors/fiat';
import { selectIdVerification } from '../../selectors/id-verification';

// Constants
import { colors, spacing, typo, vars } from '../../theme';

// Hooks
import { useScreen } from '../../hooks/useScreen';
import { ICONS, REMIX } from '../../constants/icons';
import {
  ACTIVITY_ROUTE,
  WEB_VIEW_ROUTE,
  WITHDRAW_ROUTE,
  BUY_BITCOIN_ROUTE,
  CASHOUT_ROUTE,
  VOUCHERS_ROUTE,
  PASS_KYC_ROUTE,
  CAMERA_ROUTE,
} from '../../constants/routes';
import { bitrefillRef, injectedBitrefillJS } from '../../constants/cash-out';
import { APPLE_TYPE } from '../../constants/auth';
import { DARK_THEME } from '../../constants/themes';
import { CONFIG_ENV } from '../../config/env';
import { WALLET_SCREEN_WRAPPER } from '../../constants/tests';
import { Z_TITLE } from '../../constants/navigation';
import { ACTIVITY_TABS } from '../../constants/common';
import { CASH_OUT_LOCATION } from '../../constants/analytics';
import { VerificationState } from '../../constants/id-verification';
import { WALLET_STATE_CONFIG_OPTIONS, RESTRICTED_FEATURES } from '../../constants/compliance';

// Types
import { CashOutData } from '../../types/earn/common';
import { CustomOfferPlacements, CustomOfferStatuses } from '../../types/launch-data';

// Utils
import { handleInvoice } from '../../utils/cash-out';
import { formatFiatValueToCurrency, formatMsatToSat } from '../../utils/amounts';
import { navigate, navigateCloseSheet, openProfile } from '../../router/navigation-service';

// Actions
import { clearBottomSheet, loadBottomSheetComponent } from '../../actions/in-app-bottom-sheet';

// Assets
import bitcoin from '../../assets/images/bitcoin.png';
import giftCards from '../../assets/images/gift-cards.png';
import transferBtc from '../../assets/images/transfer-btc.png';
import transferBtcLight from '../../assets/images/transfer-btc-light.png';
import coinbase from '../../assets/images/coinbase.png';
import lock from '../../assets/images/lock-2.png';
import pending from '../../assets/images/pending-3.png';

// Analytics
import { HighValueClickType, trackAppHighValueClickHelper } from '../../analytics/mixpanel/events';
import { WALLET } from '../../constants/app';
import { useApplovinPreload } from '../../hooks/query/useApplovinPreload';

const PAGE_TITLE = Z_TITLE;

const WalletIconLock = styled(FastImage)`
  width: 29px;
  height: 34px;
`;

const WalletIconPending = styled(FastImage)`
  width: 32px;
  height: 34px;
`;

const Wrapper = styled.ScrollView`
  flex: 1;
  padding: ${spacing.base * 3}px 0;
`;

const BalanceWrapper = styled(Animated.View)`
  flex-direction: row;
  align-items: center;
  justify-items: center;
`;

const BalanceLabel = styled.Text`
  font-size: 45px;
  font-family: ${typo.main.bold};
  color: ${({ theme }) => theme?.colors.brandThemeColor};
  font-family: ${typo.main.whyteRegular};
  margin: 0 0 0 8px;
  padding: 0;
`;

const SatsLabel = styled.Text`
  font-size: 18px;
  padding-bottom: 2px;
  top: 10px;
  left: 8px;
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const FiatLabel = styled.Text`
  margin-top: -4px;
  text-transform: uppercase;
  font-size: ${typo.size.middle}px;
  letter-spacing: ${typo.letterSpacing.loose}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  text-align: center;
`;

const TopWalletWrapper = styled(AnimatedTouchable)`
  padding: ${spacing.base * 2}px;
  border-radius: ${vars.borderRadius}px;
  margin-bottom: 5px;
  align-items: center;
  justify-content: center;
`;

const Card = styled.View`
  border-radius: ${spacing.base * 3}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  background-color: ${({ theme }) => theme?.colors.walletCards};
  padding: 10px 9px 13px 9px;
  flex-grow: 1;
  margin: 0 ${spacing.base * 3}px 5px;
`;

const CarouselTitle = styled(CardTitle)`
  padding-left: 27px;
`;

const LearnSection = styled.View`
  gap: 13px;
`;

const LearnCardWrapper = styled.View`
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  width: 100%;
`;

const CashOutWrapper = styled.View`
  position: relative;
  justify-content: flex-end;
  align-items: center;
  overflow: visible;
`;

const Flag = styled.View<{ $bg: string }>`
  background-color: ${({ $bg }) => $bg || colors.lime};
  padding: 2px 8px;
  border-radius: 12px;
  position: absolute;
  z-index: 2;
  top: 0px;
  overflow: visible;
`;

const FlagText = styled(PrimaryLabel)<{ $color: string }>`
  font-size: 10px;
  font-family: ${typo.main.regular};
  color: ${({ $color }) => $color || colors.blackBlue};
`;

const FlagTextBold = styled(FlagText)`
  font-family: ${typo.main.whyteBold};
`;

const LearnCardTextWrapper = styled.View`
  justify-content: space-between;
  flex-direction: column;
  flex-grow: 1;
`;

const CashOutComp = memo(
  ({
    text,
    imageSrc,
    imageRemoteSrc,
    imageWidth,
    imageHeight,
    flag,
    onPress,
    bonusMultiplier,
    isCustomOffer = false,
    order,
  }: {
    text: string;
    imageSrc: any;
    imageRemoteSrc: string;
    imageWidth: number;
    imageHeight: number;
    bonusMultiplier?: number;
    onPress: () => void;
    flag?: string;
    isCustomOffer?: boolean;
    order?: number;
  }) => {
    const handleOnPress = useCallback(() => {
      if (isCustomOffer) {
        trackAppHighValueClickHelper({
          order,
          tab: WALLET,
          feature_detail: text,
          feature: HighValueClickType.CashOut,
        });
      }
      onPress();
    }, [onPress]);
    return (
      <CashOutWrapper>
        {flag && (
          <Flag $bg={bonusMultiplier ? colors.red3 : colors.lime}>
            <FlagText $color={bonusMultiplier ? colors.white : colors.blackBlue}>
              {bonusMultiplier && (
                <FlagTextBold $color={bonusMultiplier ? colors.white : colors.blackBlue}>
                  {bonusMultiplier}x{' '}
                </FlagTextBold>
              )}
              {flag}
            </FlagText>
          </Flag>
        )}
        <SmallCard onPress={handleOnPress}>
          <FastImage
            style={{
              width: imageWidth,
              height: imageHeight,
            }}
            source={imageRemoteSrc ? { uri: imageRemoteSrc } : imageSrc}
          />
          <CardText $small>{text}</CardText>
        </SmallCard>
      </CashOutWrapper>
    );
  }
);

const WalletInfoComp = memo(
  ({
    balance,
    balanceFiat,
    handleNavigateTransactions,
    walletBalanceAnimation,
    onIconClick,
    icon,
  }: {
    balance: string;
    balanceFiat: string;
    handleNavigateTransactions: () => void;
    walletBalanceAnimation: { current: Animated.Value };
    onIconClick?: () => void;
    icon?: ReactNode;
  }) => {
    const imageStyle = useMemo(
      () => ({
        width: 39,
        height: 39,
      }),
      []
    );

    return (
      <Animated.View style={{ opacity: walletBalanceAnimation.current }}>
        <TopWalletWrapper onPress={onIconClick ?? handleNavigateTransactions}>
          <BalanceWrapper>
            {icon ? icon : <FastImage style={imageStyle} source={bitcoin} />}
            <BalanceLabel>{balance}</BalanceLabel>
            <SatsLabel>sats</SatsLabel>
          </BalanceWrapper>
          <FiatLabel>{balanceFiat}</FiatLabel>
        </TopWalletWrapper>
      </Animated.View>
    );
  },
  (prevProps, nextProps) =>
    prevProps.balance === nextProps.balance &&
    prevProps.balanceFiat === nextProps.balanceFiat &&
    prevProps.walletBalanceAnimation === nextProps.walletBalanceAnimation &&
    prevProps.handleNavigateTransactions === nextProps.handleNavigateTransactions &&
    prevProps.onIconClick === nextProps.onIconClick &&
    prevProps.icon === nextProps.icon
);

const LearnComp = memo(
  ({
    learnData,
  }: {
    learnData: Array<{
      text: string;
      img: { src: string; height: number; width: number };
      youtubeUrl: string;
      intercomId: string;
      label: string;
    }>;
  }) => {
    return !learnData?.length ? null : (
      <View key="learn" style={{ marginHorizontal: spacing.base * 3 }}>
        <CardTitle>Learn</CardTitle>
        <LearnSection>
          {learnData.map(({ text, img, youtubeUrl, intercomId, label }) => {
            // Memoize the onPress function
            const handlePress = useCallback(() => {
              if (youtubeUrl) {
                Linking.openURL(youtubeUrl);
              } else {
                Intercom.presentContent(IntercomContent.helpCenterCollectionsWithIds([intercomId]));
              }
            }, [youtubeUrl, intercomId]);

            return (
              <SmallCard key={text} onPress={handlePress}>
                <LearnCardWrapper>
                  <Image
                    resizeMode="contain"
                    source={{ uri: img.src }}
                    style={{
                      width: 63,
                      height: (img.height / img.width) * 63,
                      marginRight: 24,
                    }}
                  />
                  <LearnCardTextWrapper>
                    <CardText $noMargin style={{ maxWidth: 196, lineHeight: 20, marginBottom: 10 }}>
                      {text}
                    </CardText>
                    <CardTextWrapper>
                      <CardText $bold $small $noMargin $italic>
                        {label}
                      </CardText>
                      {youtubeUrl ? (
                        <Icon name={ICONS.RMX_SHARE} type={REMIX} color={colors.magicBlue} size={14} />
                      ) : (
                        <Icon name={ICONS.RMX_ARROW_RIGHT} type={REMIX} color={colors.magicBlue} size={16} />
                      )}
                    </CardTextWrapper>
                  </LearnCardTextWrapper>
                </LearnCardWrapper>
              </SmallCard>
            );
          })}
        </LearnSection>
      </View>
    );
  },
  (prevProps, nextProps) => prevProps.learnData === nextProps.learnData
);

export const WalletScreen = () => {
  const { screenWidth } = useScreen();
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const {
    data: { email, oauthType },
  } = useSelector(selectAccount);
  const lnAddr = useSelector(selectUsernameCompliant);
  const wallet = useSelector(selectWallet);
  const { data: adsConfig } = useAds();
  const btcPrice = useSelector(selectFiatBTCUSD);
  const isFetchingWallet = useSelector(selectIsFetchingWallet);
  const hasFetchedWallet = useSelector(selectHasFetchedWallet);
  const preferredCurrencyBalance = useSelector(selectPreferredCurrencyBalance);
  const preferredCurrencyISOCode = useSelector(selectPreferredCurrencyISOCode);
  const settings = useSelector(selectSettings);

  const { data: appLovinViewId } = useApplovinPreload();

  const {
    spendLockShouldKyc,
    spendLock,
    spendLockPending,
    isCheckingKycStatus,
    recheckKycStatus,
    spendLockModalVisible,
    onCloseSpendLockModal,
    showSpendLockModal,
  } = useSpendLock();
  const complianceConfig = useSelector(selectWalletStateConfig);
  const { status: verificationStatus } = useSelector(selectIdVerification);

  const shouldPassKyc =
    (complianceConfig[RESTRICTED_FEATURES.BUY_BITCOIN] === WALLET_STATE_CONFIG_OPTIONS.KYC &&
      verificationStatus !== VerificationState.Approved) ||
    spendLockShouldKyc;

  const balance = useMemo(() => `${formatMsatToSat(wallet?.data?.balance)}`, [wallet?.data?.balance]);

  const balanceFiat = useMemo(
    () => formatFiatValueToCurrency(preferredCurrencyBalance || 0, preferredCurrencyISOCode),
    [preferredCurrencyBalance, preferredCurrencyISOCode, settings]
  );

  const isFromOnboarding = useSelector(selectIsFromOnboarding);
  const hasRenderedScreen = useSelector(selectHasRenderedScreen);

  const { adgateData, isFetching: isFetchingLaunchData, customOffers, btcChartData } = useLaunchDataAuth();
  const { data: learnData } = useLearnSection();

  const navigateVouchers = useCallback(() => navigateCloseSheet(VOUCHERS_ROUTE), []);
  const navigateWithdraw = useCallback(() => navigateCloseSheet(WITHDRAW_ROUTE), []);
  const navigateKYC = useCallback(() => navigateCloseSheet(PASS_KYC_ROUTE), []);

  const blockedUserAction = useMemo(
    () => (shouldPassKyc ? navigateKYC : spendLockPending ? showSpendLockModal : recheckKycStatus ?? null),
    [shouldPassKyc, recheckKycStatus, showSpendLockModal, navigateKYC, spendLockPending]
  );

  const handleNavigateTransactions = useCallback(() => {
    dispatch(clearBottomSheet());
    navigate(ACTIVITY_ROUTE, { switchTo: ACTIVITY_TABS.TRANSACTIONS });
  }, []);

  const navigateCamera = useCallback(() => navigateCloseSheet(CAMERA_ROUTE), []);

  const navigateCoinbase = () => {
    navigate(BUY_BITCOIN_ROUTE, { location: CASH_OUT_LOCATION });
  };

  const navigateBitrefill: (...args: Array<any>) => any = useCallback(async () => {
    const urlParams = {
      ref: bitrefillRef,
      paymentMethod: 'lightning',
      theme: theme.type.toLowerCase(),
      utm_source: 'ZBDWALLET',
      email: '',
    };
    if (oauthType !== APPLE_TYPE) urlParams.email = email;
    const queryString = new URLSearchParams(urlParams).toString();
    const finalUrl = `${CONFIG_ENV.BITREFILL_DOMAIN}?${queryString}`;
    navigateCloseSheet(WEB_VIEW_ROUTE, {
      injectedJS: injectedBitrefillJS,
      title: formatFiatValueToCurrency(
        wallet?.data?.preferredCurrencyBalance || 0,
        wallet?.data?.preferredCurrencyISOCode
      ),
      uri: finalUrl,
      onMessage: async (e) =>
        await handleInvoice({
          messageData: e.nativeEvent.data,
          loadBottomSheetComponent: (params) => dispatch(loadBottomSheetComponent(params)),
          wallet,
          theme,
          oauthType,
        }),
    });
  }, [wallet.data.preferredCurrencyBalance, wallet?.data?.preferredCurrencyISOCode, theme.type, email]);

  const navbarWrapperStyles = {
    width: '100%',
    borderBottomWidth: 0,
  };

  const navbarProps = {
    leftIconTestID: 'SNAP_myzbdNavbarIcon',
    title: PAGE_TITLE,
    leftIconOnPress: () => openProfile(),
  };

  const handleAddressClicked = useCallback(() => {
    dispatch(
      loadBottomSheetComponent({
        component: () => <AddressSheet />,
        customHeight: 490,
      })
    );
  }, []);

  const walletBalanceAnimation = useRef(new Animated.Value(1));

  const mainCard = useMemo(
    () => (
      <Card key="mainCard">
        <LnAddrComp handleAddressClicked={handleAddressClicked} lnAddr={lnAddr} />
        <WalletInfoComp
          icon={
            blockedUserAction ? (
              spendLockPending ? (
                <WalletIconPending source={pending} />
              ) : (
                <WalletIconLock source={lock} />
              )
            ) : undefined
          }
          onIconClick={blockedUserAction}
          balance={balance}
          balanceFiat={balanceFiat}
          handleNavigateTransactions={handleNavigateTransactions}
          walletBalanceAnimation={walletBalanceAnimation}
        />
        {hasRenderedScreen && <BuyBitcoinAnimatedButton />}
      </Card>
    ),
    [
      balance,
      balanceFiat,
      theme.type,
      lnAddr,
      hasRenderedScreen,
      spendLockPending,
      spendLockShouldKyc,
      spendLock,
      shouldPassKyc,
      blockedUserAction,
      handleNavigateTransactions,
    ]
  );

  const animatePulsateBalance = useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(walletBalanceAnimation.current, {
          toValue: 0.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(walletBalanceAnimation.current, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // animate by default as we are showing stale balance on app launch (if user logged in before)
  useEffect(() => {
    animatePulsateBalance();
  }, []);

  // animate when fetching, stop when not fetching (hasFetchedWallet is true after very first fetch)
  useEffect(() => {
    if (isFetchingWallet) {
      animatePulsateBalance();
    } else if (hasFetchedWallet) {
      walletBalanceAnimation.current.setValue(1);
    }
  }, [isFetchingWallet, hasFetchedWallet]);

  const cashoutOptions = useCallback(() => {
    const cashoutData: CashOutData[] = [];

    customOffers?.data?.forEach((offer, index) => {
      if (offer.placement === CustomOfferPlacements.CashOut) {
        cashoutData.push({
          text: offer.title,
          isCustomOffer: true, // used to trigger event only
          imageRemoteSrc: offer.icon_url,
          bonusMultiplier: offer.status === CustomOfferStatuses.Bonus && offer.bonus_multiplier,
          imageWidth: 50,
          imageHeight: 50,
          order: index,
          onPress: () => (blockedUserAction ? blockedUserAction() : navigate(CASHOUT_ROUTE, { offer })),
          flag: 'New User Bonus!',
        });
      }
    });

    cashoutData.push(
      {
        text: 'Transfer Bitcoin',
        imageSrc: theme.type === DARK_THEME ? transferBtcLight : transferBtc,
        imageWidth: 123,
        imageHeight: 49,
        onPress: blockedUserAction ?? navigateWithdraw,
      },
      {
        text: 'Buy Gift Cards',
        imageSrc: giftCards,
        imageWidth: 112,
        imageHeight: 55,
        onPress: blockedUserAction ?? navigateBitrefill,
      }
    );

    return cashoutData;
  }, [
    adsConfig?.coinbase,
    adsConfig?.coinbase_offer_url,
    navigateCoinbase,
    navigateWithdraw,
    navigateBitrefill,
    theme,
    customOffers,
    coinbase,
    giftCards,
    transferBtc,
    transferBtcLight,
    customOffers,
    spendLockShouldKyc,
    blockedUserAction,
  ]);

  const toRender = useMemo(() => {
    const toReturn = [
      mainCard,
      <View key="cashout">
        <CarouselTitle>Cash out</CarouselTitle>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={screenWidth - spacing.base * 4}
          contentContainerStyle={{
            gap: spacing.base * 2,
            height: 114,
            paddingHorizontal: 27,
          }}
        >
          {cashoutOptions().map(
            ({
              imageHeight,
              imageSrc,
              imageRemoteSrc,
              imageWidth,
              text,
              onPress,
              flag,
              bonusMultiplier,
              isCustomOffer,
              order,
            }) => (
              <CashOutComp
                key={text}
                text={text}
                flag={flag}
                isCustomOffer={isCustomOffer}
                bonusMultiplier={bonusMultiplier}
                imageRemoteSrc={imageRemoteSrc}
                imageSrc={imageSrc}
                imageWidth={imageWidth}
                imageHeight={imageHeight}
                onPress={shouldPassKyc ? navigateKYC : onPress}
                order={order}
              />
            )
          )}
        </ScrollView>
      </View>,
      <ToolsComp
        key="tools"
        btcChartData={btcChartData}
        navigateVouchers={navigateVouchers}
        navigateTransactions={handleNavigateTransactions}
        navigateScanQrCode={navigateCamera}
      />,
      <LearnComp key="learn" learnData={learnData} />,
    ];

    return toReturn;
  }, [
    navigateBitrefill,
    navigateWithdraw,
    handleAddressClicked,
    learnData,
    settings,
    preferredCurrencyISOCode,
    customOffers,
    mainCard,
    btcPrice,
    btcChartData,
    complianceConfig,
    navigateVouchers,
    handleNavigateTransactions,
    navigateCamera,
    cashoutOptions,
  ]);

  const transRef = useSpringRef();

  const transition = useTrail(toRender.length, {
    key: (item: { css: string; height: number }) => item.css,
    ref: transRef,
    from: { opacity: 0, translateY: 10 },
    to: { opacity: 1, translateY: 0 },
  });

  useEffect(() => {
    if (hasRenderedScreen) {
      transRef.start();
    }
  }, [hasRenderedScreen, learnData]);

  useEffect(() => {
    let timeoutId;
    if (hasRenderedScreen)
      if (!isFetchingLaunchData) transRef.start();
      else
        timeoutId = setTimeout(() => {
          transRef.start();
        }, 2000);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [hasRenderedScreen, learnData, isFetchingLaunchData]);

  const cards = useMemo(
    () =>
      transition.map((style, index) => (
        <animated.View style={{ opacity: style.opacity, transform: [{ translateY: style.translateY }] }} key={index}>
          {toRender[index]}
        </animated.View>
      )),
    [toRender, learnData, settings, preferredCurrencyISOCode, btcPrice, btcChartData]
  );

  const handleStartupModal = useCallback(() => {
    if (adgateData?.data?.instantPayment?.shouldShow) return <AdgateInstantModal />;
    const offer = customOffers?.data?.find((offer) => offer.show_pop_up === true);
    if (offer) {
      return <CustomOffersModal oneTimeUse offer={offer} />;
    }
  }, [adgateData, customOffers]);

  return (
    <ScreenWrapperContainer
      noBottom
      testID={WALLET_SCREEN_WRAPPER}
      accessibilityLabel={WALLET_SCREEN_WRAPPER}
      style={{
        backgroundColor: theme.colors.background,
        flex: 1,
        marginBottom: 60,
      }}
    >
      <NavBarContainer showActivityButton navbarWrapperStyles={navbarWrapperStyles} {...navbarProps} />
      {isFromOnboarding && <SdkLinKMessage />}
      <TopPadding />
      <WalletNotificationsZone />
      <SpendLockModal
        isCheckingKycStatus={isCheckingKycStatus}
        visible={spendLockModalVisible || isCheckingKycStatus}
        onClose={onCloseSpendLockModal}
      />
      <Wrapper
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={<RefreshControlWrapper />}
      >
        {cards}
        <AppLovinMrecBanner
          viewId={appLovinViewId}
          wrapperStyle={{ marginTop: spacing.base * 2, marginHorizontal: spacing.base * 3, width: 'auto' }}
        />
      </Wrapper>
      {handleStartupModal()}
      <RenderDevEnv />
    </ScreenWrapperContainer>
  );
};
