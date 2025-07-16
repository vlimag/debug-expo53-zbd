import React, { useCallback, useContext, memo, useMemo } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  View,
  NativeSyntheticEvent,
  NativeScrollEvent,
  ImageSourcePropType,
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useIsFocused } from '@react-navigation/native';
import styled from 'styled-components/native';

// Components
import { ZbdOfferBannerCard } from '../../../components/earn/quests/zbd-offers/zbd-offer-card';
import { ZbdOfferDefaultCard } from '../../../components/earn/quests/zbd-offers/zbd-offer-default-card';
import { BoldLabel } from '../../../components/atoms/styled-atoms/styled';
import { Skeleton } from '../../../components/atoms/skeleton';

// Hooks
import { useOffers } from '../../../hooks/query/zbd-offers/useOffers';
import { useOnOfferClick } from '../../../hooks/query/zbd-offers/useOnOfferClick';

// Constants
import { colors, spacing } from '../../../theme';
import { ALL_OFFERS_SCREEN_ID } from '../../../constants/tests';

// Context
import { TabScrollContext } from '../../../router/quests-navigator';

// Types
import { ZbdOfferType } from '../../../types/earn/zbd-offers';

const Container = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
`;

const HeaderWrapper = styled.View`
  padding: ${spacing.base * 2}px ${spacing.base * 3}px 0;
`;

const SectionTitle = styled(BoldLabel)`
  font-size: 20px;
  margin-top: ${spacing.base * 3}px;
  margin-bottom: ${spacing.base * 2}px;
`;

const HotOfferWrapper = styled.View`
  flex-wrap: wrap;
  gap: ${spacing.base}px;
`;

const EmptyViewContainer = styled.View`
  align-items: center;
  position: relative;
  z-index: -1;
  justify-content: center;
  margin-top: 40px;
`;

const EmptyViewText = styled.Text`
  color: ${colors.lightGray4};
  font-size: 16px;
`;

type OffersHeaderProps = {
  hotOffers: ZbdOfferType[];
  isLoadingHotOffers: boolean;
};

const OffersHeader: React.FC<OffersHeaderProps> = memo(({ hotOffers, isLoadingHotOffers }) => {
  const onOfferClick = useOnOfferClick();

  const onOfferClickMemo = useCallback(
    ({ offer }: { offer: ZbdOfferType }) => {
      onOfferClick({ offer });
    },
    [onOfferClick]
  );

  if (isLoadingHotOffers) return <Skeleton amount={2} />;

  return (
    <>
      <HeaderWrapper style={{ position: 'relative', zIndex: 0 }}>
        {!!hotOffers?.length && (
          <HotOfferWrapper>
            {hotOffers.slice(0, 2).map((offer, index) => (
              <View key={offer.id} style={{ marginBottom: spacing.base }}>
                <ZbdOfferBannerCard
                  animatedIndex={index}
                  onOfferClick={() => onOfferClickMemo({ offer })}
                  offer={offer}
                  isHotOffer
                />
              </View>
            ))}
          </HotOfferWrapper>
        )}

        <SectionTitle>Find a quest and earn!</SectionTitle>
      </HeaderWrapper>
    </>
  );
});

export const AllOffersScreen = memo(() => {
  const onOfferClick = useOnOfferClick();

  const isFocused = useIsFocused();

  const { regularOffersFilteredAndSorted, fetchNextPage, isFetchingNextPage, isLoadingOffers } = useOffers({
    searchParams: {
      category: null,
      sort: null,
    },
  });

  const { hotOffers, regularOffers } = useMemo(() => {
    if (!regularOffersFilteredAndSorted) {
      return {
        hotOffers: [],
        regularOffers: [],
      };
    }
    return {
      hotOffers: regularOffersFilteredAndSorted.slice(0, 2),
      regularOffers: regularOffersFilteredAndSorted.slice(2),
    };
  }, [regularOffersFilteredAndSorted]);

  // Get the callback from context to hide/show the tab bar on scroll
  const { onScroll, onScrollBeginDrag, onScrollEndDrag } = useContext(TabScrollContext);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!isFocused) return;
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    const offsetY = contentOffset.y;
    // Decide if near bottom
    const isAtBottom = layoutMeasurement.height + offsetY >= contentSize.height - 35;

    onScroll?.(offsetY, isAtBottom);

    const isNearBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 100;
    if (isNearBottom && !isFetchingNextPage) {
      fetchNextPage?.();
    }
  };

  const handleScrollBeginDrag = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!isFocused) return;
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    const offsetY = contentOffset.y;
    const isAtBottom = layoutMeasurement.height + offsetY >= contentSize.height - 25;

    onScrollBeginDrag?.(offsetY, isAtBottom);
  };

  const handleScrollEndDrag = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!isFocused) return;
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    const offsetY = contentOffset.y;
    const isAtBottom = layoutMeasurement.height + offsetY >= contentSize.height - 15;

    onScrollEndDrag?.(offsetY, isAtBottom);
  };

  const onOfferClickMemo = useCallback(
    ({ offer }: { offer: ZbdOfferType }) => {
      onOfferClick({ offer });
    },
    [onOfferClick]
  );

  // Render each "regular" offer
  const renderRegularOfferItem = useCallback((item: ZbdOfferType) => {
    if (!item) return null;
    return (
      <Animated.View
        entering={FadeInUp.delay(200)}
        key={item.id}
        style={{ marginHorizontal: spacing.base * 3, position: 'relative', zIndex: -1 }}
      >
        <ZbdOfferDefaultCard
          title={item.headline}
          description={item.shortDescription}
          image={(item.creativeFileUrl || '') as ImageSourcePropType}
          onOfferClick={() => onOfferClickMemo({ offer: item })}
          amountSats={item.reward}
        />
      </Animated.View>
    );
  }, []);

  if (isLoadingOffers) {
    return (
      <Container>
        <Skeleton amount={6} marginTop={spacing.base * 3} gap={spacing.base * 2.5} />
      </Container>
    );
  }

  return (
    <Container testID={ALL_OFFERS_SCREEN_ID}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        onScrollBeginDrag={handleScrollBeginDrag}
        onScrollEndDrag={handleScrollEndDrag}
        scrollEventThrottle={16}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {/* HEADER */}
        <OffersHeader hotOffers={hotOffers} isLoadingHotOffers={isLoadingOffers} />

        {/* REGULAR OFFERS */}
        {isLoadingOffers ? (
          <Skeleton amount={2} />
        ) : regularOffers && regularOffers.length > 0 ? (
          regularOffers.map(renderRegularOfferItem)
        ) : (
          <EmptyViewContainer>
            <EmptyViewText>No offers found.</EmptyViewText>
          </EmptyViewContainer>
        )}

        {/* FOOTER - show loading if fetching next page */}
        {isFetchingNextPage && <ActivityIndicator style={{ margin: spacing.base * 2 }} />}
        <EmptyViewContainer />
      </ScrollView>
    </Container>
  );
});
