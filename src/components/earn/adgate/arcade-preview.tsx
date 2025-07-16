/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */

/* eslint-disable react/prop-types */

import React, { useCallback, useEffect, useState, useLayoutEffect, useRef, memo } from 'react';
import { FlatList, Platform, ScrollView, View } from 'react-native';
import styled from 'styled-components/native';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { useTheme } from 'styled-components';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import numeral from 'numeral';

// Constants
import { colors, vars, typo, spacing } from '../../../theme';
import { RESIZE_CONTAIN } from '../../../constants/image';
import { EARN_ROUTE, ADGATE_OFFER_ROUTE } from '../../../constants/routes';
import { PLATFORM_IOS } from '../../../constants/platform';

// Components
import { PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { AnimatedTouchable } from '../../animated-touchable';
import { OutOfOrderCard } from '../out-of-order-card';
import { EarnCard } from '../earn-card';

// Hooks
import { useAdgateOffers } from '../../../hooks/query/useAdgateOffers';
import { useAndroidBackButton } from '../../../hooks/useAndroidBackButton';
import { useAdgate } from '../../../hooks/useAdgate';
import { useLaunchDataAuth } from '../../../hooks/query/useLaunchDataAuth';
import { useScreen } from '../../../hooks/useScreen';

// Utils
import { navigate } from '../../../router/navigation-service';
import { addPlural } from '../../../utils/string';

// Assets
import coin from '../../../assets/images/earn/survey-coin.png';

// Types
import { AdgateOffer } from '../../../types/earn/adgate';
import { OfferwallType } from '../../../types/earn/common';

const PADDING_HORIZONTAL = spacing.base * 3;
const MIDDLE_IMAGE_MARGIN = 16;
const CARD_SIZE = 240;
const TOTAL_WIDTH = CARD_SIZE * 3 + PADDING_HORIZONTAL * 2 + MIDDLE_IMAGE_MARGIN * 2;

const getCalculatedValues = (screenWidth: number) => {
  const MAGIC_NUMBER = (screenWidth * 36) / 393;
  const OFFSET_LEFT_CENTER = TOTAL_WIDTH / 3 - MAGIC_NUMBER;
  return { MAGIC_NUMBER, OFFSET_LEFT_CENTER };
};

const ListSection = styled.View`
  padding: 0;
  gap: 10px;
`;

const ListSectionTitle = styled(PrimaryLabel)`
  font-size: ${typo.size.medium2}px;
`;

const ListSectionTitleWrapper = styled.View`
  gap: ${spacing.base}px;
  flex-flow: row;
  align-items: center;
  padding: 0 ${spacing.base * 3}px;
`;

const HorizontalItemWrapper = styled.View`
  width: ${({ $width }) => $width || 164}px;
  margin-bottom: 20px;
  overflow: hidden;
`;

const SmallItemTitle = styled(PrimaryLabel)`
  font-size: 12px;
  width: 100%;
  margin-top: 10px;
  max-width: 146px;
  color: ${({ $darkColor, theme }) => ($darkColor ? colors.blackBlue : theme.colors.textPrimary)};
`;

const GameSmallImageWrapper = styled(AnimatedTouchable)`
  border-radius: 12px;
  overflow: hidden;
  width: ${({ $width }) => $width || 146}px;
`;

const GameSmallImage = styled(FastImage)`
  width: ${({ $size }) => $size || 146}px;
  height: ${({ $size }) => $size || 146}px;
  border-radius: 12px;
`;

const TotalPointsWrapper = styled.View<{ $bannerRight?: number }>`
  background-color: ${colors.white};
  border-radius: ${vars.borderRadius}px;
  display: flex;
  flex-flow: row;
  justify-content: center;
  align-items: center;
  position: absolute;
  right: ${({ $bannerRight }) => $bannerRight || 18}px;
  top: 5px;
  z-index: 5;
  border: 1px solid ${colors.dark};
  padding: 0 5px;
`;

const TotalPointsWrapperFeatured = styled(TotalPointsWrapper)`
  right: 10px;
  top: 10px;
`;

const EarnInner = styled.View`
  align-items: flex-end;
  flex-flow: row;
  gap: 4px;
  height: 20px;
`;

const SatsAmount = styled(PrimaryLabel)<{ $crossed?: boolean }>`
  margin-top: 4px;
  font-size: ${typo.size.middle}px;
  font-family: ${({ $crossed }) => ($crossed ? typo.main.whyteRegular : typo.main.whyteBold)};
  line-height: ${typo.size.middle * 1.2}px;
  text-decoration-line: ${({ $crossed }) => ($crossed ? 'line-through' : 'none')};
  color: ${colors.dark};
`;

const Sats = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
  line-height: ${typo.size.middle}px;
  color: ${colors.dark};
`;

const FeaturedWrapper = styled.View`
  margin-bottom: 30px;
`;

const Card = styled(AnimatedTouchable)`
  width: ${CARD_SIZE}px;
  height: ${CARD_SIZE}px;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
`;

const CarouselImage = styled(FastImage)`
  width: 100%;
  height: 100%;
  border-radius: 12px;
`;

const CoinImage = styled.Image`
  width: 15px;
  height: 16px;
  margin-right: 5px;
`;

const HiddenView = styled.View`
  position: absolute;
  z-index: -1;
  opacity: 0;
`;

interface OffersList {
  featured: Array<AdgateOffer>;
  popular: Array<AdgateOffer>;
  highestPaying: Array<AdgateOffer>;
}

type Props = {
  setAdgateReady: () => void;
};

const handleSmallItemClick = ({
  item,
  instantPayment,
}: {
  totalAmount: number;
  item: AdgateOffer;
  sublocation: string;
  instantPayment?: boolean;
  isModal?: boolean;
}) => {
  navigate(ADGATE_OFFER_ROUTE, { item, instantPayment });
};

export const SmallItem = ({
  item,
  sublocation,
  width,
  bannerRight,
  instantPayment,
  additionalAction = () => {},
  onPress,
  isModal,
  noAction,
  renderTitle = true,
  renderSats = true,
  onPressAndContinue,
}: {
  item: AdgateOffer;
  sublocation?: string;
  width?: number;
  bannerRight?: number;
  instantPayment?: boolean;
  additionalAction?: () => void;
  onPress?: () => void;
  onPressAndContinue?: () => void;
  isModal?: boolean;
  noAction?: boolean;
  renderTitle?: boolean;
  renderSats?: boolean;
}) => {
  const { launchAdgate } = useAdgate();

  const totalAmount = item.total_promotional_points ? item.total_promotional_points : item.total_points;
  return (
    <HorizontalItemWrapper $width={width}>
      {renderSats && (
        <TotalPointsWrapper $bannerRight={bannerRight}>
          <CoinImage resizeMode={RESIZE_CONTAIN} source={coin} />
          <EarnInner>
            <SatsAmount>{numeral(totalAmount).format('0,0')}</SatsAmount>
            <Sats>{addPlural('sat', totalAmount)}</Sats>
          </EarnInner>
        </TotalPointsWrapper>
      )}
      {!!item.icon_url && (
        <View>
          <GameSmallImageWrapper
            $width={width}
            onPress={() => {
              if (noAction) return;
              if (onPress) return onPress();
              if (onPressAndContinue) onPressAndContinue();

              if (Platform.OS === PLATFORM_IOS) {
                return launchAdgate();
              }
              handleSmallItemClick({ totalAmount, item, sublocation, instantPayment, isModal });
              additionalAction();
            }}
          >
            <GameSmallImage
              $size={width}
              resizeMode={RESIZE_CONTAIN}
              source={{
                uri: item.icon_url,
              }}
            />
          </GameSmallImageWrapper>
        </View>
      )}
      {renderTitle && <SmallItemTitle $darkColor={instantPayment}>{item.anchor}</SmallItemTitle>}
    </HorizontalItemWrapper>
  );
};

const EarnCardWrapper = styled.View`
  margin-bottom: 30px;
`;

export const RenderMiniList = memo(
  ({
    title,
    icon,
    list,
    width,
    noPaddingLeft,
    instantPayment,
  }: {
    title?: string;
    icon: Source;
    list: AdgateOffer[];
    width?: number;
    noPaddingLeft?: boolean;
    instantPayment?: boolean;
  }) => {
    if (list?.length <= 0) return null;
    return (
      <ListSection>
        {title && (
          <ListSectionTitleWrapper>
            <FastImage
              style={{
                width: 13,
                height: 13,
              }}
              resizeMode={RESIZE_CONTAIN}
              source={icon}
            />
            <ListSectionTitle>{title}</ListSectionTitle>
          </ListSectionTitleWrapper>
        )}
        <FlatList
          showsHorizontalScrollIndicator={false}
          data={list}
          renderItem={({ item, index }) => (
            <SmallItem key={index} item={item} sublocation={title} width={width} instantPayment={instantPayment} />
          )}
          keyExtractor={(item) => String(item.id)}
          horizontal
          contentContainerStyle={{ paddingLeft: noPaddingLeft ? 0 : spacing.base * 3 }}
        />
      </ListSection>
    );
  }
);

export const ZBDArcade = memo(
  ({ setAdgateReady }: Props) => {
    const { screenWidth } = useScreen();
    const { OFFSET_LEFT_CENTER } = getCalculatedValues(screenWidth);
    const theme = useTheme();
    const [rerender, setRerender] = useState(null);
    const errorRef = useRef(false);

    const [offers, setOffers] = useState<OffersList>({
      featured: [],
      popular: [],
      highestPaying: [],
    });

    const { data: offersData, isFetching, isError } = useAdgateOffers();
    const { adgateData } = useLaunchDataAuth();

    useAndroidBackButton();

    const [imagesLoaded, setImagesLoaded] = useState<(string | number)[]>([]);
    const [imageLoaded, setImageLoaded] = useState<boolean>(false);
    const scrollViewRef = useRef(null);

    useLayoutEffect(() => {
      if (imagesLoaded.length === 3 && scrollViewRef?.current) {
        scrollViewRef.current.scrollTo({
          x: OFFSET_LEFT_CENTER,
          animated: false,
        });
      }
    }, [scrollViewRef?.current, imagesLoaded]);

    useEffect(() => {
      if (isError) {
        errorRef.current = true;
        setImagesLoaded([]);
        setImageLoaded(false);
      }
    }, [isError]);

    useEffect(() => {
      if (rerender === null) {
        // we force a re-render to ensure adgate animates in
        setRerender(true);
        setTimeout(() => {
          setRerender(false);
          // tell parent component adgate is ready to render
          setAdgateReady();
        }, 0);
      }
    }, [imagesLoaded, rerender]);

    useEffect(() => {
      if (Array.isArray(offersData?.offers)) {
        const featured = offersData.offers.slice(0, 3);
        const popular = offersData.offers.slice(3, 9);

        const excludedOfferIds = [...featured, ...popular].map((offer) => offer.id);
        // Exclude featured and popular offers, sort by total possible payment amount
        const highestPaying = offersData.offers
          .filter((offer) => !excludedOfferIds.includes(offer.id))
          .sort((a, b) => b.total_points - a.total_points)
          .slice(0, 6);

        setOffers({
          featured,
          popular,
          highestPaying,
        });
      }
    }, [offersData]);

    const handleFeaturedClick = ({ item }: { item: AdgateOffer }) => {
      navigate(ADGATE_OFFER_ROUTE, {
        item,
        instantPayment: adgateData?.data?.instantPayment?.isActive,
      });
    };

    const renderFeatured = useCallback(() => {
      if (offers.featured.length <= 0) return null;
      return (
        <FeaturedWrapper>
          <ScrollView
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            horizontal
            decelerationRate="fast"
            snapToInterval={OFFSET_LEFT_CENTER}
            contentContainerStyle={{
              paddingRight: PADDING_HORIZONTAL,
              paddingLeft: PADDING_HORIZONTAL,
            }}
            scrollEventThrottle={16}
          >
            {offers.featured.map((item, index) => {
              if (!item?.icon_url) return null;
              const totalAmount = item.total_promotional_points ? item.total_promotional_points : item.total_points;
              return (
                <Card
                  key={item.id}
                  style={
                    index === 1 && {
                      marginRight: MIDDLE_IMAGE_MARGIN,
                      marginLeft: MIDDLE_IMAGE_MARGIN,
                    }
                  }
                  onPress={() => handleFeaturedClick({ item })}
                  activeOpacity={1}
                >
                  <>
                    <TotalPointsWrapperFeatured>
                      <CoinImage resizeMode={RESIZE_CONTAIN} source={coin} />
                      <EarnInner>
                        <SatsAmount>{numeral(totalAmount).format('0,0')}</SatsAmount>
                        <Sats>{addPlural('sat', totalAmount)}</Sats>
                      </EarnInner>
                    </TotalPointsWrapperFeatured>
                    {!!item.icon_url && (
                      <CarouselImage
                        source={{
                          uri: item.icon_url,
                          priority: FastImage.priority.high,
                          cache: FastImage.cacheControl.immutable,
                        }}
                        onLoad={() => {
                          setImageLoaded(true);
                          setImagesLoaded([...imagesLoaded, item.id]);
                        }}
                        resizeMode={RESIZE_CONTAIN}
                        onLoadStart={() => setImageLoaded(false)}
                      />
                    )}
                    {!imageLoaded && (
                      <SkeletonPlaceholder backgroundColor={colors.gray} speed={1000}>
                        <SkeletonPlaceholder.Item width={CARD_SIZE} height={CARD_SIZE} borderRadius={4} opacity={0.3} />
                      </SkeletonPlaceholder>
                    )}
                  </>
                </Card>
              );
            })}
          </ScrollView>
        </FeaturedWrapper>
      );
    }, [theme, offers.featured, imageLoaded, imagesLoaded, isFetching, offersData]);

    /**
     * render error if request fails or adgate is not enabled and also render it if we refetched
     * succesfuly but are still loading the images so we animate the UI in
     * */
    if (
      isError ||
      (offersData && 'offers' in offersData && Array.isArray(offersData.offers) && !offersData.offers.length) ||
      (errorRef.current && imagesLoaded.length < 3)
    ) {
      if (rerender === null) {
        setRerender(false);
        setAdgateReady();
      }
      return (
        <OutOfOrderCard
          description={
            <>
              Your game progress is safe.{' '}
              {!(
                offersData &&
                'offers' in offersData &&
                Array.isArray(offersData.offers) &&
                offersData.offers.length
              ) || imagesLoaded.length < 3
                ? `If you're on a VPN, please disable and try again.`
                : 'Please check back soon.'}
            </>
          }
          bottomNode={
            <>
              {/* this exists just so we load up all the images we need to animate the component in */}
              <HiddenView>
                {offersData && 'offers' in offersData && Array.isArray(offersData.offers) && offersData.offers.length
                  ? renderFeatured()
                  : undefined}
              </HiddenView>
            </>
          }
          btnOnPress={() => navigate(EARN_ROUTE)}
          btnLabel="Find Other Games"
          title="The arcade is currently out of order"
        />
      );
    }

    if (rerender) return null;

    return (
      <EarnCardWrapper>
        <EarnCard type={OfferwallType.adgate} index={0} />
      </EarnCardWrapper>
    );
  },
  (prevProps, nextProps) => prevProps.setAdgateReady === nextProps.setAdgateReady
);
