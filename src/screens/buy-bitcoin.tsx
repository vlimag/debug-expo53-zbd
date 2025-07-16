import React, { memo, useMemo } from 'react';
import styled from 'styled-components/native';
import Animated from 'react-native-reanimated';

// Utils
import { goBack } from '../router/navigation-service';

// Components
import { NavBarContainer } from '../containers/nav-bar';
import { PrimaryLabel } from '../components/atoms/styled-atoms/styled';
import { BannerCard } from '../components/earn/custom-offers/banner-card';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { SmallCard } from '../components/earn/custom-offers/card';
import { TopPadding } from '../components/atoms/top-padding';
import { PriceChart } from '../components/price-chart';

// Constants
import { spacing, typo, vars } from '../theme';
import { RESIZE_CONTAIN } from '../constants/image';
import { ICONS } from '../constants/icons';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { useLaunchDataAuth } from '../hooks/query/useLaunchDataAuth';

// Assets
import banxaLogo from '../assets/images/earn/banxa/logo.png';
import btcSideways from '../assets/images/bitcoin-sideways-sparkle.png';
import sparkle from '../assets/images/earn/prefix-start.png';

// Types
import { CustomOfferPlacements } from '../types/launch-data';
import { ChartRanges } from '../types/btc-chart';

const ContentContainer = styled.ScrollView`
  padding: ${spacing.base * 3}px;
  flex: 1;
`;

const BuyBTCSectionWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  margin: ${spacing.base}px 0 ${spacing.base * 2}px;
`;

const SectionImg = styled(Animated.Image)`
  width: 25px;
  height: 25px;
  margin: 0 10px;
`;

const SectionTitle = styled(PrimaryLabel)`
  font-size: ${typo.size.medium4}px;
`;

export const Content = styled.View`
  padding: 10px;
`;

const CardsContainer = styled.View`
  gap: ${spacing.base * 1.5}px;
`;

const ChartWrapper = styled.View`
  background-color: ${({ theme }) => theme.colors.background8};
  border-radius: ${vars.borderRadius}px;
  margin-bottom: ${spacing.base * 3}px;
`;

export const BuyBitcoinCards = () => {
  const { customOffers } = useLaunchDataAuth();
  const placements = useMemo(
    () => customOffers?.data?.filter?.((offer) => offer.placement === CustomOfferPlacements.BuyBitcoin),
    [customOffers]
  );

  return (
    <CardsContainer>
      {placements?.map((el) =>
        el.bonus_banner_url || el.banner_url ? (
          <BannerCard key={el.title} offer={el} />
        ) : (
          <SmallCard key={el.title} offer={el} />
        )
      )}
      <SmallCard
        offer={{
          title: 'Banxa',
          subtitle: 'Buy Bitcoin on ZBD powered by Banxa',
          localImage: banxaLogo,
        }}
      />
    </CardsContainer>
  );
};

export const BuyBitcoinScreen = memo(() => {
  const { btcChartData } = useLaunchDataAuth();
  useAndroidBackButton();
  return (
    <ScreenWrapperContainer>
      <NavBarContainer leftIconOnPress={goBack} title="Buy Bitcoin" leftIconName={ICONS.ARROW_LEFT} />
      <TopPadding />
      <ContentContainer contentContainerStyle={{ paddingBottom: spacing.base * 5 }}>
        {btcChartData?.data?.[ChartRanges.OneDay]?.length && (
          <ChartWrapper>
            <PriceChart />
          </ChartWrapper>
        )}
        <BuyBTCSectionWrapper>
          <SectionImg source={btcSideways} resizeMode={RESIZE_CONTAIN} />
          <SectionTitle>Buy Bitcoin</SectionTitle>
          <SectionImg source={sparkle} resizeMode={RESIZE_CONTAIN} />
        </BuyBTCSectionWrapper>
        <BuyBitcoinCards />
      </ContentContainer>
    </ScreenWrapperContainer>
  );
});
