import React from 'react';
import styled from 'styled-components/native';
import { ScrollView, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

// Constants
import { spacing, typo, vars, colors, screenWidth } from '../../../theme';
import { LIGHT_THEME } from '../../../constants/themes';
import { SHOPPING_OFFERS_ROUTE, SHOPPING_OFFER_ROUTE } from '../../../constants/routes';
import { RESIZE_CONTAIN } from '../../../constants/image';
import { ICONS } from '../../../constants/icons';

// Components
import { SectionTitle } from '../../section-title';
import { BoldLabel } from '../../atoms/styled-atoms/styled';
import { Icon } from '../../icon';
import { AnimatedTouchable } from '../../animated-touchable';

// Assets
import star from '../../../assets/images/earn/star-v2.png';
import clouds from '../../../assets/images/shopping/join-basket.png';

// Hooks
import { useImageColors } from '../../../hooks/useImageColors';

// Types
import { FinfareOfferSectionItem } from '../../../types/shopping/offers';

// Utils
import { getCashbackDisplay } from '../../../utils/shopping';
import { navigate } from '../../../router/navigation-service';
import { truncate } from '../../../utils/string';

// Analytics
import { trackOpenFinfareOfferScreen } from '../../../analytics/mixpanel/events';

const MIN_WIDTH = 100;
const CARD_WIDTH = Math.max(Math.floor(screenWidth * 0.25), MIN_WIDTH);
const BASE_MARGIN = spacing.base * 1.5;

const OfferWrapper = styled(AnimatedTouchable)`
  width: ${CARD_WIDTH}px;
  height: 150px;
  border-radius: ${vars.borderRadius * 2}px;
  overflow: hidden;
  background-color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.white : colors.offDark3)};
  align-items: center;
  gap: ${spacing.base * 1.25}px;
`;

const BrandLogoWrapper = styled.View`
  width: 50px;
  height: 50px;
  border-radius: 50px;
  overflow: hidden;
  margin-top: -50px;
  border: 1px;
  border-color: ${colors.veryLightBorder};
  justify-content: center;
  align-items: center;
  background-color: ${colors.white};
`;

const BrandLargeBg = styled.View<{ $color: string }>`
  width: 100%;
  height: 50px;
  background: ${({ $color }) => $color};
`;

const BrandLargeBgOverlay = styled.View`
  flex: 1;
  background: rgba(0, 0, 0, 0.05);
`;

const OfferAmount = styled.View`
  background-color: ${colors.lime};
  padding: 2px ${spacing.base}px 0 ${spacing.base}px;
  border-radius: ${vars.borderRadius}px;
  justify-content: center;
  align-items: center;
  height: 40px;
`;

const OfferAmountLabel = styled(BoldLabel)`
  line-height: ${typo.size.middle}px;
  font-size: ${typo.size.tiny}px;
`;

const CloudsImage = styled.Image`
  width: 80px;
  height: ${80 / 1.24}px;
  margin-top: 12px;
`;

const IconWrapper = styled.View`
  border-radius: 50px;
  width: 25px;
  height: 25px;
  justify-content: center;
  align-items: center;
  border: 1px solid ${colors.dark};
`;

const offerItemOnPress = ({
  offerName,
  brandName,
  brandUid,
}: {
  offerName: string;
  brandName: string;
  brandUid: string;
}) => {
  trackOpenFinfareOfferScreen({
    offer_name: offerName,
    brand_name: brandName,
    offer_url: 'not-available',
  });
  navigate(SHOPPING_OFFER_ROUTE, { brandId: brandUid });
};

const OfferItem = ({
  offersLength,
  item,
  index,
}: {
  offersLength: number;
  item: FinfareOfferSectionItem;
  index: number;
}) => {
  const fallbackColor = colors.magicBlue;
  const bgOptions = useImageColors({ imageUrl: item.brand_logo_img_url, fallbackColor });

  return (
    <OfferWrapper
      key={item.brand_uid}
      style={{ marginLeft: BASE_MARGIN, marginRight: index === offersLength - 1 ? BASE_MARGIN : 0 }}
      onPress={() =>
        offerItemOnPress({ offerName: item.offer_name, brandName: item.brand_name, brandUid: item.brand_uid })
      }
    >
      <BrandLargeBg
        $color={bgOptions?.primary !== fallbackColor ? bgOptions.primary : bgOptions?.secondary || fallbackColor}
      >
        <BrandLargeBgOverlay />
      </BrandLargeBg>
      <BrandLogoWrapper>
        <FastImage
          style={{
            width: 50,
            height: 50,
          }}
          source={{ uri: item.brand_logo_img_url }}
        />
      </BrandLogoWrapper>
      <BoldLabel>{truncate(item.brand_name, 9)}</BoldLabel>
      <OfferAmount>
        <OfferAmountLabel style={{ color: colors.dark }}>
          {getCashbackDisplay({ rewardType: item.reward_type, maxOffer: item.brand_max_customer_offer })}
        </OfferAmountLabel>
        <OfferAmountLabel>Cashback</OfferAmountLabel>
      </OfferAmount>
    </OfferWrapper>
  );
};

const MoreOffers = () => (
  <OfferWrapper onPress={() => navigate(SHOPPING_OFFERS_ROUTE)}>
    <CloudsImage source={clouds} resizeMode={RESIZE_CONTAIN} />
    <BoldLabel>More Offers</BoldLabel>
    <IconWrapper>
      <Icon size={14} name={ICONS.ARROW_RIGHT} color={colors.dark} />
    </IconWrapper>
  </OfferWrapper>
);

export const JustForYou = ({ offers }: { offers: FinfareOfferSectionItem[] }) => {
  return (
    <View>
      <SectionTitle
        prefixImage={star}
        customWrapperStyles={{
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: spacing.base,
        }}
        label="Just For You"
        customFont={typo.main.regular}
        customFontSize={18}
        prefixImageSize={15}
      />
      <ScrollView
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        scrollEventThrottle={32}
        contentContainerStyle={{ paddingLeft: 25 - BASE_MARGIN, paddingRight: 25 - BASE_MARGIN }}
      >
        {offers.map((item, index) => (
          <OfferItem offersLength={offers.length} key={index} item={item} index={index} />
        ))}
        <MoreOffers />
      </ScrollView>
    </View>
  );
};
