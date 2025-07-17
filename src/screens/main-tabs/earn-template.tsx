/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

import FastImage from '@d11/react-native-fast-image';
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useSelector } from 'react-redux';
import { css } from 'styled-components';
import styled from 'styled-components/native';

// Components & Containers
import { TopPadding, topPaddingSize } from '../../components/atoms/top-padding';
import { CoinLoader } from '../../components/common/coin-loader';
import { ZBDTapeFooter } from '../../components/common/zbd-tape-footer';
import { AppLovinMrecBanner } from '../../components/earn/applovin/applovin-mrec-banner';
import { EarnUnavailable } from '../../components/earn/earn-unavailable';
import { EarnAdsComponent } from '../../components/earn/handle-earn-cards';
import { FeaturedCarousel } from '../../components/gaming/featured-carousel';
import { RefreshControlWrapper } from '../../components/refresh-control';
import { ServiceInterruption } from '../../components/service-interruption';
import { Spacer } from '../../components/spacer';
import { NavBarContainer } from '../../containers/nav-bar';
import { RedirectionContainer } from '../../containers/redirection';
import { ScreenWrapperContainer } from '../../containers/screenWrapper';

// Utils
import { openProfile } from '../../router/navigation-service';
import { getFeaturedByZbdCacheKey } from '../../utils/cache';

// Hooks
import { useAdsAndPreferences } from '../../hooks/earn-screen/useAdsAndPreferences';
import { useDeepLinking } from '../../hooks/earn-screen/useDeepLinking';
import { useOnboardingQuest } from '../../hooks/query/useOnboardingQuest';
import { useAppDispatch } from '../../hooks/redux';

// Selectors
import { selectFingerpringData } from '../../selectors/fingerprint';
import { selectFeaturedEarnGames, selectGames } from '../../selectors/games';
import { selectTheme } from '../../selectors/theme';

// Constants
import { CONFIG_ENV } from '../../config/env';
import { BLOG_CACHE_KEY, EARN_ADS_CACHE_KEY } from '../../constants/cache';
import { isAndroid, isIOS } from '../../constants/is-platform';
import { Z_TITLE } from '../../constants/navigation';
import { PLATFORM_ANDROID } from '../../constants/platform';
import { DARK_THEME } from '../../constants/themes';
import { colors, spacing } from '../../theme';

// Hooks
import { EarnTab } from '../../constants/earn';
import { useScreen } from '../../hooks/useScreen';

// Actions
import { fetchWallet } from '../../actions/fetch-wallet';
import { fetchFeaturedEarnGames } from '../../actions/games';

// Services
import CacheService from '../../services/cache';

// Assets
import arcade from '../../assets/images/earn/z-arcade.png';
import quests from '../../assets/images/earn/z-quests.png';

const ScrollViewInnerWrapper = styled.View<{ $screenHeight: number }>`
  padding-top: ${spacing.base}px;
  min-height: ${({ $screenHeight }) => $screenHeight - topPaddingSize - 70}px;
  ${(props) =>
    props.showingFullPageRetryCta &&
    `
    justify-content: center;
    align-items: center;
    padding-top: 0px;
    margin-top: -10%;
  `}
`;

const FooterWrapper = styled.View`
  width: 100%;
  height: 200px;
  justify-content: center;
`;

const LoaderWrapper = styled(Animated.View)<{ $screenHeight: number }>`
  min-height: ${({ $screenHeight }) => $screenHeight - 400}px;
`;

const SvgTopWrapper = styled.View<{
  $errorFetchingGames?: boolean;
  $errorFetchingAdsConfig: boolean;
}>`
  ${({ $errorFetchingGames, theme }) =>
    !$errorFetchingGames &&
    css`
      background-color: ${theme.type === DARK_THEME ? theme.colors.background7 : colors.white};
    `}
  margin-top: 40px;
  z-index: -1;
`;

const SvgTop = styled(Svg)`
  margin-top: -85px;
  margin-bottom: -55px;
`;

const SvgBottomWrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.background7};
  position: relative;
`;

const SvgBottom = styled(Svg)`
  position: absolute;
  z-index: -1;
  top: -7px;
`;

const BottomView = styled.View`
  height: 200px;
  margin-bottom: -200px;
  width: 100%;
  background-color: ${({ theme }) => theme.colors.background7};
`;

const TitleImage = styled(FastImage)`
  height: 36px;
  width: 70%;
  align-self: center;
  margin-bottom: ${spacing.base * 1.5}px;
`;

type Props = {
  route: Record<string, any>;
  navigation: Record<string, any>;
  tab: EarnTab;
  testId: string;
};

const navbarWrapperStyles = {
  width: '100%',
  borderBottomWidth: 0,
};

const HeaderTitle = ({ tab }: { tab: EarnTab }) => {
  switch (tab) {
    case EarnTab.QUESTS: {
      return <TitleImage source={quests} />;
    }
    case EarnTab.GAMES: {
      return <TitleImage source={arcade} />;
    }
    default:
      return null;
  }
};

const RenderBannerAd = ({ tab, key }: { tab: EarnTab; key: number }) => {
  if (tab !== EarnTab.GAMES && tab !== EarnTab.QUESTS) return null;
  return (
    <AppLovinMrecBanner
      key={`${tab}-banner-${key}`}
      wrapperStyle={{
        marginTop: spacing.base * 2,
        marginHorizontal: spacing.base * 3,
        width: 'auto',
      }}
    />
  );
};

/**
 * @summary
 * This component is used to render the Earn screen and also to render
 * the Games screen on iOS.
 *
 * 2 different HUBDB tables are used for each "Featured by ZBD" section - one for each screen.
 * The Games tab on IOS also contains the Blog component.
 *
 * For the Earn screen we use 2 SVG paths to achieve the wavy UI effect the design team created.
 *
 * @remarks
 * Please note that initially we render everything with an opacity of 0, until we have decided what should
 * be displayed. Once we have decided what should be displayed then the showContent flag is set to true.
 * At that same time we also set a key to re-render and animate the components in.
 *
 * look for: key={showContent.toString()}
 *
 * Due to this we render the contents with a delay of 300ms to ensure theres enough time to process this re-render.
 */
export const EarnTemplate = memo((props: Props) => {
  const { screenHeight } = useScreen();
  const theme = useSelector(selectTheme);
  const dispatch = useAppDispatch();
  const { retryingFingerprint } = useSelector(selectFingerpringData);
  const [key, setKey] = useState(0);
  const { blog, blogError, featuredEarnError, featuredError } = useSelector(selectGames);
  const [carouselReady, setCarouselReady] = useState<boolean>(false);

  const { route, navigation, tab } = props;

  const {
    adsConfig,
    adsError,
    earnLoaded,
    setEarnLoaded,
    refetchAdsConfig,
    invalidateFingerprintAndRefetchAdsConfig,
    showingFullPageRetryCta,
    earnLoading,
    setLoadingAnimationCompleted,
    isDummyFingerprint,
    isLoadingEarnPromos,
    isAdsLoading,
  } = useAdsAndPreferences(tab);

  const { isLoading: isLoadingOnboardingQuests } = useOnboardingQuest({
    options: {
      enabled: false,
    },
  });

  useDeepLinking({ route, navigation, adsConfig });

  const onPullDownToRefresh = useCallback(async () => {
    switch (tab) {
      case EarnTab.QUESTS:
      case EarnTab.GAMES: {
        await Promise.all([
          CacheService.invalidateCache(EARN_ADS_CACHE_KEY),
          CacheService.invalidateCache(BLOG_CACHE_KEY),
          CacheService.invalidateCache(
            getFeaturedByZbdCacheKey(CONFIG_ENV.HUB_DB_DISCOVER_BITCOIN_GAMES_ID),
          ),
        ]);
        break;
      }
      default: {
        await Promise.all([
          CacheService.invalidateCache(EARN_ADS_CACHE_KEY),
          CacheService.invalidateCache(getFeaturedByZbdCacheKey(CONFIG_ENV.HUB_DB_EARN_TAB)),
        ]);
        break;
      }
    }
    refetchAdsConfig?.();
    dispatch(fetchWallet());
    /**
     * causes component to re-render, which reanimates everything in and makes us refetch blog
     * and featured by zbd (they fetch data on mount)
     */
    setKey((key) => key + 1);
  }, []);

  useEffect(() => {
    setTimeout(() => {
      setCarouselReady(true);
      __DEV__ && setEarnLoaded(true);
    }, 4000);
  }, []);

  const profileImageOnPress = useCallback(() => openProfile(), []);

  const navbarProps = useMemo(
    () => ({
      leftIconTestID: 'SNAP_myzbdNavbarIcon',
      title: Z_TITLE,
      leftIconOnPress: profileImageOnPress,
      leftIconColor: theme.colors.navbarIcon,
    }),
    [theme],
  );

  const showFooter = useMemo(() => {
    switch (tab) {
      case EarnTab.QUESTS:
      case EarnTab.EARN:
        return true;
      case EarnTab.GAMES:
        return isIOS;
      default:
        return false;
    }
  }, [tab]);

  const onEarnLoaded = useCallback(() => setEarnLoaded(true), []);

  // if fetching promos errors out we still render
  // same for the onbarding quests
  const showContent = useMemo(
    () =>
      // if we're still loading earn or promos or there is an error fetching adconfig
      !isLoadingEarnPromos &&
      // if we're stil loading onboarding quests
      !isLoadingOnboardingQuests &&
      !isAdsLoading &&
      (adsError
        ? carouselReady && (tab === EarnTab.GAMES ? !!blog || !!blogError : true)
        : !!adsConfig),
    [
      carouselReady,
      adsError,
      earnLoading,
      isLoadingEarnPromos,
      earnLoaded,
      isLoadingOnboardingQuests,
      blog,
      isAdsLoading,
      adsConfig,
    ],
  );

  const renderCoin = useCallback(() => {
    if (showContent) return null;
    return (
      <LoaderWrapper $screenHeight={screenHeight} entering={FadeIn} exiting={FadeOut.delay(200)}>
        <CoinLoader onCycleCompleted={() => setLoadingAnimationCompleted(true)} />
      </LoaderWrapper>
    );
  }, [showContent]);

  const FooterLines = useCallback(
    () => (
      <FooterWrapper>
        <ZBDTapeFooter />
      </FooterWrapper>
    ),
    [],
  );

  const BottomFooter = useCallback(
    () => (
      <SvgBottomWrapper>
        {!featuredEarnError && (
          <SvgBottom height={100} width={screenHeight} viewBox='0 0 1440 320'>
            <Path
              fill={theme.type === DARK_THEME ? theme.colors.background7 : colors.white}
              d='M0,160L1440,256L1440,0L0,0Z'
            />
          </SvgBottom>
        )}
        <FooterLines />
      </SvgBottomWrapper>
    ),
    [theme, featuredEarnError],
  );

  const TopSVGWaves = useCallback(
    () => (
      <SvgTop height={200} width={screenHeight} viewBox='0 0 1440 320'>
        <Path
          fill={theme.colors.background}
          d='M0,128L80,149.3C160,171,320,213,480,208C640,203,800,149,960,138.7C1120,128,1280,160,1360,176L1440,192L1440,0L1360,0C1280,0,1120,0,960,0C800,0,640,0,480,0C320,0,160,0,80,0L0,0Z'
        />
      </SvgTop>
    ),
    [theme],
  );

  const setReady = useCallback(() => setCarouselReady(true), []);

  const renderBottomContent = useCallback(() => {
    if ([EarnTab.GAMES, EarnTab.QUESTS].includes(tab))
      return (
        <>
          <SvgTopWrapper
            style={{ marginTop: spacing.base * 8 }}
            $errorFetchingGames={!!featuredEarnError}
            $errorFetchingAdsConfig={adsError}
          >
            <TopSVGWaves />
          </SvgTopWrapper>
          <BottomFooter />
        </>
      );

    return (
      <SvgTopWrapper $errorFetchingGames={!!featuredEarnError} $errorFetchingAdsConfig={adsError}>
        <TopSVGWaves />
        {!featuredEarnError && isAndroid && (
          <FeaturedCarousel
            showTitle
            setReady={setReady}
            showPagination={false}
            toFetch={fetchFeaturedEarnGames}
            selector={selectFeaturedEarnGames}
          />
        )}
        {isAndroid && <Spacer verticalSpace={60} />}
        <BottomFooter />
      </SvgTopWrapper>
    );
  }, [theme, showFooter, featuredEarnError, tab, featuredError, adsError, blogError]);

  const opacityMemo = useMemo(() => ({ opacity: showContent ? 1 : 0 }), [showContent]);

  const renderContent = useCallback(() => {
    return (
      <View key={showContent.toString()}>
        <View style={opacityMemo}>
          <HeaderTitle tab={tab} />
          <EarnAdsComponent
            tab={tab}
            adsConfig={adsConfig}
            adsError={adsError}
            onRetry={invalidateFingerprintAndRefetchAdsConfig}
            setEarnLoaded={onEarnLoaded}
          />
          <RenderBannerAd tab={tab} key={key} />
          {renderBottomContent()}
        </View>
      </View>
    );
  }, [theme, showContent, adsConfig, adsError, showFooter, tab, retryingFingerprint, key]);

  return (
    <ScreenWrapperContainer noBottom testID={props.testId} accessibilityLabel={props.testId}>
      <NavBarContainer
        showActivityButton
        navbarWrapperStyles={navbarWrapperStyles}
        {...navbarProps}
      />
      <TopPadding />
      {isDummyFingerprint && <ServiceInterruption />}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: Platform.OS === PLATFORM_ANDROID ? 0 : spacing.base * 4,
        }}
        scrollEventThrottle={80}
        refreshControl={<RefreshControlWrapper onRefresh={onPullDownToRefresh} />}
      >
        <ScrollViewInnerWrapper
          $screenHeight={screenHeight}
          key={key}
          showingFullPageRetryCta={showingFullPageRetryCta}
        >
          {showingFullPageRetryCta ? (
            <EarnUnavailable
              noFeaturesLoaded
              retryButton
              onRetry={invalidateFingerprintAndRefetchAdsConfig}
            />
          ) : (
            <>
              {renderCoin()}
              {renderContent()}
            </>
          )}
        </ScrollViewInnerWrapper>
        <BottomView />
      </ScrollView>
      <RedirectionContainer />
    </ScreenWrapperContainer>
  );
});
