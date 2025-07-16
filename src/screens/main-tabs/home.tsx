import React, { memo, useCallback, useMemo, useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import { ImageURISource, RefreshControl, View } from 'react-native';

// Components
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { NavBarContainer } from '../../containers/nav-bar';
import { TopPadding } from '../../components/atoms/top-padding';
import { EarnCard } from '../../components/earn/earn-card';
import { CoinLoader } from '../../components/common/coin-loader';
import { OrderedTextSection } from '../../components/ordered-text-section';
import { SectionTitle } from '../../components/section-title';
import { ForYouSection } from '../../components/earn/wallet-for-you-section';
import { DiscordSection } from '../../components/discord-section';
import { EarnOutOfOrderCard } from '../../components/earn/earn-out-of-order-card';
import { AppLovinMrecBanner } from '../../components/earn/applovin/applovin-mrec-banner';
import { WalletBalanceElegant } from '../../components/nav-bar/balance-elegant';
import { BitcoinZone } from '../../components/home/bitcoin-zone';
import { RewardsSection } from '../../components/rewards-section';
import { ReferralBannerTwo } from '../../components/referral-banner-two';
import { TwoForTwoModal } from '../../components/two-for-two-modal';
import { ContestCard } from '../../components/contest-card';

// Actions
import { fetchWallet } from '../../actions/fetch-wallet';

// Services
import CacheService from '../../services/cache';

// Hooks
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';
import { useGetHubDbData } from '../../hooks/useHubDBTableData';
import { useAppDispatch } from '../../hooks/redux';
import { useLaunchDataAuth } from '../../hooks/query/useLaunchDataAuth';
import { useAds } from '../../hooks/query/useAds';

// Utils
import { openProfile } from '../../router/navigation-service';
import { invalidateContestQueries } from '../../utils/contests';

// Constants
import { colors, spacing, typo } from '../../theme';
import { Z_TITLE } from '../../constants/navigation';
import { CONFIG_ENV } from '../../config/env';
import { HOME_SCREEN_WRAPPER } from '../../constants/tests';
import { HOME_TAB_ORDERED_TITLES, HOME_TAB_ORDERED_DESCRIPTIONS } from '../../constants/home-tab';
import { EARN_ADS_CACHE_KEY, HOME_TAB_ORDERED_TEXT_SECTION } from '../../constants/cache';

// Types
import { OfferwallType } from '../../types/earn/common';
import { ChartRanges } from '../../types/btc-chart';

const animationCardSectionDelayMS = 100;
const animationCardDelayMS = 150;

const CardsWrapper = styled.ScrollView`
  margin: ${spacing.base}px 0 0;
  gap: ${spacing.base}px;
  flex: 1;
`;

const LoaderWrapper = styled.View`
  justify-content: center;
  align-items: center;
  margin-top: ${spacing.base * 4}px;
`;

const EarnOutOfOrderWrapper = styled.View`
  flex: 0;
  margin-vertical: 16px;
  margin-horizontal: 4px;
  height: auto;
`;

type SectionProps = {
  key: string;
  title?: string;
  image?: string | ImageURISource;
  Component: React.FC<any>;
  props?: any;
};

const OutOfOrder = () => {
  const { invalidateFingerprintAndRefetchAdsConfig } = useAds();
  return (
    <EarnOutOfOrderWrapper>
      <EarnOutOfOrderCard onRetry={invalidateFingerprintAndRefetchAdsConfig} />
    </EarnOutOfOrderWrapper>
  );
};

const SectionComponent = memo(({ section, index }: { section: SectionProps; index: number }) => {
  return (
    <View key={section.key} style={{ marginBottom: 20 }}>
      {section.title && (
        <SectionTitle
          customWrapperStyles={{ alignItems: 'center', justifyContent: 'flex-start', gap: spacing.base }}
          enteringDelay={(index + 1) * animationCardSectionDelayMS}
          animation
          prefixImage={section.image as ImageURISource}
          label={section.title}
          customFontSize={typo.size.medium}
          prefixImageSize={15}
        />
      )}
      <section.Component {...section.props} enteringDelay={(index + 1) * animationCardDelayMS} />
    </View>
  );
});

const navbarWrapperStyles = {
  width: '100%',
  borderBottomWidth: 0,
};

export const HomeTabScreen = () => {
  const theme = useTheme();
  const { data: communityData, isLoading: hubDbLoading } = useGetHubDbData(CONFIG_ENV.HB_COMMUNITY);
  const { data: adsConfig, isError: adsConfigError, refetch: refetchAdsConfig, isFetching: adsIsFetching } = useAds();
  const [key, setKey] = useState<number>(0);
  const { btcChartData } = useLaunchDataAuth();
  const dispatch = useAppDispatch();
  useAndroidBackButton();

  const onPullDownToRefresh = useCallback(async () => {
    await CacheService.invalidateCache(EARN_ADS_CACHE_KEY);
    refetchAdsConfig?.();
    dispatch(fetchWallet());
    setKey((key) => key + 1);
    invalidateContestQueries();
  }, [dispatch, refetchAdsConfig]);

  const sections: SectionProps[] = useMemo(
    () =>
      [
        {
          key: `ordered-text-section-${key}`,
          Component: OrderedTextSection,
          props: {
            titles: HOME_TAB_ORDERED_TITLES,
            descriptions: HOME_TAB_ORDERED_DESCRIPTIONS,
            cacheKey: HOME_TAB_ORDERED_TEXT_SECTION,
          },
        },
        (adsConfigError || !adsConfig) && {
          key: `out-of-order-${key}`,
          Component: OutOfOrder,
        },
        adsConfig?.for_you.length && {
          key: 'for-you-section',
          Component: ForYouSection,
        },
        !!adsConfig?.daily_quest_avg_payout && {
          key: `polls-${key}`,
          Component: EarnCard,
          props: { type: OfferwallType.poll },
        },
        { key: 'rewards', Component: RewardsSection },
        btcChartData?.data?.[ChartRanges.OneDay] && {
          key: `buy-bitcoin-${key}`,
          title: 'Bitcoin Zone',
          Component: BitcoinZone,
        },
        {
          key: 'contest',
          title: '',
          Component: ContestCard,
          props: { displayedInHomePage: true },
        },
        {
          key: 'invite',
          title: 'Invite Friends & Earn!',
          Component: ReferralBannerTwo,
          props: { buttonCta: true, styles: { marginHorizontal: spacing.base * 3 } },
        },
        communityData?.length && {
          key: 'discord',
          title: 'Happening on Discord',
          Component: DiscordSection,
          props: { communityData: communityData || null },
        },
      ].filter(Boolean),
    [communityData, adsConfig, btcChartData, adsConfigError, onPullDownToRefresh, key]
  );

  const navbarProps = useMemo(
    () => ({
      leftIconTestID: 'SNAP_myzbdNavbarIcon',
      title: Z_TITLE,
      showActivityButton: false,
      leftIconOnPress: openProfile,
      RightComp: WalletBalanceElegant,
      leftIconColor: theme.colors.navbarIcon,
    }),
    [theme.colors.navbarIcon]
  );

  return (
    <ScreenWrapperContainer testID={HOME_SCREEN_WRAPPER} accessibilityLabel={HOME_SCREEN_WRAPPER} noBottom>
      <TwoForTwoModal />
      <NavBarContainer navbarWrapperStyles={navbarWrapperStyles} {...navbarProps} />
      <TopPadding />
      <CardsWrapper
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={80}
        contentContainerStyle={{ paddingBottom: 80 }}
        refreshControl={
          <RefreshControl
            colors={[colors.white]}
            refreshing={hubDbLoading || adsIsFetching}
            onRefresh={onPullDownToRefresh}
            tintColor={theme.colors.loaderBrand}
            progressBackgroundColor={theme.colors.loaderBrand}
          />
        }
      >
        {(hubDbLoading || adsIsFetching) && key === 0 ? (
          <LoaderWrapper>
            <CoinLoader />
          </LoaderWrapper>
        ) : (
          sections.map((section, index) => <SectionComponent key={section.key} section={section} index={index} />)
        )}

        <AppLovinMrecBanner
          wrapperStyle={{ marginBottom: spacing.base * 4, marginHorizontal: spacing.base * 3, width: 'auto' }}
        />
      </CardsWrapper>
    </ScreenWrapperContainer>
  );
};
