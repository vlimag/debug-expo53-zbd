import React, { useCallback, useEffect, useLayoutEffect, memo, useRef, useState } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import FastImage from '@d11/react-native-fast-image';
import { Platform, View, Linking, ActivityIndicator } from 'react-native';

// Hooks
import { usePreferences } from '../../hooks/query/usePreferences';
import { useAppDispatch } from '../../hooks/redux';
import { useScreen } from '../../hooks/useScreen';

// Selectors
import { selectFeaturedGames } from '../../selectors/games';

// Components
import { AnimatedTouchable } from '../animated-touchable';

// Actions
import { fetchFeaturedGames } from '../../actions/games';
import { clickMarketingCard } from '../../actions/mixpanel-specifics';

// Constants
import { colors, spacing, typo } from '../../theme';
import { RESIZE_CONTAIN } from '../../constants/image';
import { PLATFORM_ANDROID, PLATFORM_IOS } from '../../constants/platform';

// Utils
import { goToUrl } from '../../router/navigation-service';

// Assets
import sparkle from '../../assets/images/title_sparkle.png';

// Types
import { ThunkAction } from '../../types/redux';

const MIN_WIDTH = 150;
const PADDING_HORIZONTAL = 20;
const MIDDLE_IMAGE_MARGIN = 16;

const getCalculatedValues = (screenWidth: number) => {
  const CARD_WIDTH = Math.max(Math.floor(screenWidth * 0.6), MIN_WIDTH);
  const CARD_HEIGHT = Math.floor(CARD_WIDTH / 1.304);
  const TOTAL_WIDTH = CARD_WIDTH * 3 + PADDING_HORIZONTAL * 2 + MIDDLE_IMAGE_MARGIN * 2;
  const MAGIC_NUMBER = (screenWidth * 36) / 393;
  const OFFSET_LEFT_CENTER = TOTAL_WIDTH / 3 - MAGIC_NUMBER;
  return { CARD_WIDTH, CARD_HEIGHT, OFFSET_LEFT_CENTER };
};

const Title = styled.Text`
  margin-top: 4px;
  font-size: 24px;
  font-family: ${typo.main.whyteRegular};
  color: ${({ theme }) => theme.colors?.textPrimary};
  line-height: 30px;
`;

const Card = styled(AnimatedTouchable)<{ $cardWidth: number; $cardHeight: number }>`
  width: ${({ $cardWidth }) => $cardWidth}px;
  height: ${({ $cardHeight }) => $cardHeight}px;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
`;

const CardsScroll = styled(ScrollView)`
  padding-top: 20px;
`;

const CarouselImage = styled(FastImage)`
  width: 100%;
  height: 100%;
  border-radius: 12px;
`;

const Pagination = styled.View`
  flex-direction: row;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
`;

const PaginationDot = styled.View`
  width: 10px;
  height: 10px;
  border-radius: 5px;
  margin: 0 5px;
  background-color: ${({ active }) => (active ? colors.lime : colors.white)};
  border: 1px solid black;
`;

const HeaderWrapper = styled.View`
  gap: ${spacing.base}px;
  flex-flow: row;
  align-items: center;
  justify-content: center;
`;

const LoaderWrapper = styled.View`
  margin-top: 20px;
`;

const MemoizedImage = memo(({ uri, onLoad }: { uri: string; onLoad: () => void }) => (
  <CarouselImage
    source={{ uri, priority: FastImage.priority.high, cache: FastImage.cacheControl.immutable }}
    onLoad={onLoad}
    resizeMode={RESIZE_CONTAIN}
  />
));

const MemoizedSparkle = memo(() => (
  <FastImage style={{ width: 19, height: 22 }} resizeMode={RESIZE_CONTAIN} source={sparkle} />
));

type Props = {
  setReady: () => void;
  showTitle?: boolean;
  showPagination?: boolean;
  toFetch?: () => ThunkAction;
  selector?: (state: any) => void;
};

export const FeaturedCarousel = memo(
  ({
    setReady,
    showTitle = true,
    showPagination = true,
    toFetch = fetchFeaturedGames,
    selector = selectFeaturedGames,
  }: Props) => {
    const { screenWidth } = useScreen();
    const { CARD_WIDTH, CARD_HEIGHT } = getCalculatedValues(screenWidth);

    const SNAP_INTERVAL = CARD_WIDTH + MIDDLE_IMAGE_MARGIN;
    const CENTER_SHIFT = (screenWidth - CARD_WIDTH) / 2;
    const cardLeft = (index: number) => PADDING_HORIZONTAL + index * CARD_WIDTH + index * MIDDLE_IMAGE_MARGIN;
    const centerOffset = (index: number) => cardLeft(index) - CENTER_SHIFT;

    const dispatch = useAppDispatch();
    const fetchGames = useCallback(async () => await dispatch(toFetch()), [dispatch, toFetch]);
    // @ts-ignore
    const { featured, loading, error } = useSelector(selector);
    const { preferences } = usePreferences();

    const [filtered, setFiltered] = useState<any[]>([]);
    const [imagesLoaded, setImagesLoaded] = useState<string[]>([]);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);

    const scrollViewRef = useRef<ScrollView>(null);

    useLayoutEffect(() => {
      if (imagesLoaded.length === 3) {
        setTimeout(setReady, 500);
      }
    }, [imagesLoaded]);

    useEffect(() => {
      if (!featured) fetchGames();
      const flt = featured?.filter(
        (item) => item?.country?.label === 'All' || item?.country?.label === preferences?.country
      );
      const left = flt?.find((item) => item.start_position.name === 'Left');
      const middle = flt?.find((item) => item.start_position.name === 'Middle');
      const right = flt?.find((item) => item.start_position.name === 'Right');
      setFiltered([left, middle, right]);
    }, [featured, preferences]);

    const totalPages = filtered.length;

    const getNearestIndex = (offsetX: number) => {
      const screenCenter = offsetX + screenWidth / 2;
      const distances = [0, 1, 2].map((index) => Math.abs(cardLeft(index) + CARD_WIDTH / 2 - screenCenter));
      return distances.indexOf(Math.min(...distances));
    };

    const handleScroll = useCallback(
      (event) => {
        const index = getNearestIndex(event.nativeEvent.contentOffset.x);
        setCurrentIndex(index);
      },
      [screenWidth]
    );

    const handleMomentumEnd = useCallback(
      (event) => {
        const index = getNearestIndex(event.nativeEvent.contentOffset.x);
        setCurrentIndex(index);
        scrollViewRef.current?.scrollTo({
          x: index === 0 ? 0 : centerOffset(index),
          animated: true,
        });
      },
      [screenWidth]
    );

    const handleLink = useCallback(
      (item, index) => {
        const link =
          (Platform.OS === PLATFORM_IOS || !item.android_redirect_url
            ? item.ios_redirect_url
            : item.android_redirect_url) || 'https://zbd.gg/z/earn';
        dispatch(
          clickMarketingCard({
            tab: Platform.OS === PLATFORM_IOS ? 'Discover' : 'Games',
            order: index === 1 ? 1 : 2,
            placement: 'Discover More',
            marketingCampaign: item.marketing_campaign,
          })
        );
        return item?.open_external_browser ? Linking.openURL(link.trimStart()) : goToUrl(link.trimStart());
      },
      [dispatch]
    );

    if (error) return null;

    return (
      <View>
        {showTitle && (
          <HeaderWrapper>
            <MemoizedSparkle />
            <Title>{Platform.OS === PLATFORM_ANDROID ? 'Featured ways to earn' : 'Powered by ZBD'}</Title>
          </HeaderWrapper>
        )}
        {loading ? (
          <LoaderWrapper>
            <ActivityIndicator />
          </LoaderWrapper>
        ) : (
          <>
            <CardsScroll
              ref={scrollViewRef}
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
              horizontal
              decelerationRate="fast"
              snapToInterval={SNAP_INTERVAL}
              contentContainerStyle={{ paddingHorizontal: PADDING_HORIZONTAL }}
              onScroll={handleScroll}
              onMomentumScrollEnd={handleMomentumEnd}
              scrollEventThrottle={16}
            >
              {filtered.map((item, index) =>
                !item?.image ? null : (
                  <Card
                    key={index}
                    $cardWidth={CARD_WIDTH}
                    $cardHeight={CARD_HEIGHT}
                    style={
                      index === 1 && {
                        marginHorizontal: MIDDLE_IMAGE_MARGIN,
                      }
                    }
                    onPress={() => handleLink(item, index)}
                    activeOpacity={1}
                  >
                    <MemoizedImage
                      uri={item.image.url}
                      onLoad={() => {
                        setImageLoaded(true);
                        setImagesLoaded((prev) => [...prev, item.id]);
                      }}
                    />
                    {!imageLoaded && (
                      <SkeletonPlaceholder backgroundColor={colors.gray} speed={1000}>
                        <SkeletonPlaceholder.Item
                          width={CARD_WIDTH}
                          height={CARD_HEIGHT}
                          borderRadius={4}
                          opacity={0.3}
                        />
                      </SkeletonPlaceholder>
                    )}
                  </Card>
                )
              )}
            </CardsScroll>
            {showPagination && (
              <Pagination>
                {Array.from({ length: totalPages }).map((_, index) => (
                  <PaginationDot key={index} active={index === currentIndex} />
                ))}
              </Pagination>
            )}
          </>
        )}
      </View>
    );
  }
);
