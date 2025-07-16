/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useEffect, useState } from 'react';
import styled from 'styled-components/native';
import { View, Linking, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import parseURL from 'url-parse';

// Components
import { ScreenWrapperContainer } from '../../../containers/screenWrapper';
import { NavBarContainer } from '../../../containers/nav-bar';
import { TopPadding } from '../../../components/atoms/top-padding';
import { BoldLabel, PrimaryLabel } from '../../../components/atoms/styled-atoms/styled';
import { Button } from '../../../components/atoms/button';
import { PlaidLink } from '../../../components/earn/finfare/offer/plaid-link';
import { Details } from '../../../components/earn/finfare/offer/details';
import { CoinLoader } from '../../../components/common/coin-loader';
import { BrandLargeImage, BrandLogoWrapper, HeaderContainer } from '../../../components/earn/finfare/offer/styled';

// Constants
import { ICONS } from '../../../constants/icons';
import { colors, typo, spacing, vars } from '../../../theme';
import { FINFARE_OFFER_SCREEN_WRAPPER_ID } from '../../../constants/tests';
import { LIGHT_THEME } from '../../../constants/themes';
import { FinfareOfferType } from '../../../constants/shopping';

// Hooks
import { useAndroidBackButton } from '../../../hooks/useAndroidBackButton';
import { useShoppingOffers } from '../../../hooks/query/shopping/useShoppingOffers';

// Utils
import { goBack } from '../../../router/navigation-service';
import { getCashbackDisplay } from '../../../utils/shopping';

// Types
import { ShoppingOffersType } from '../../../types/shopping/offers';
import { ButtonTypes } from '../../../types/components/atoms/button';

// Analytics
import { trackOpenActivateAndShopNow } from '../../../analytics/mixpanel/events';

const Wrapper = styled.ScrollView`
  margin-bottom: ${spacing.regular}px;
`;

const OfferAmount = styled.View`
  background-color: ${colors.lime};
  padding: ${spacing.base}px ${spacing.base * 1.5}px;
  border-radius: ${vars.borderRadius}px;
`;

const OfferName = styled(BoldLabel)`
  font-size: ${typo.size.medium2}px;
`;

const ButtonWrapper = styled.View`
  padding: 0 ${spacing.base * 2.5}px;
`;

const BrandWebsiteText = styled(PrimaryLabel)`
  color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.magicBlue : colors.white)};
`;

const shopHandler = ({ offer }: { offer: ShoppingOffersType }) => {
  trackOpenActivateAndShopNow({ offer_id: offer.offer_uid, offer_url: offer.tracking_url || 'not-available' });
  Linking.openURL(offer.tracking_url);
};

const parseDomain = ({ url }: { url: string }) => {
  const parsed = parseURL(url);
  return `${parsed.protocol}//${parsed.host}`;
};

const OfferComponent = ({ offer }: { offer: ShoppingOffersType }) => (
  <>
    <HeaderContainer>
      <BrandLargeImage
        source={{ uri: offer.brand_large_img_url, priority: 'high' }}
        resizeMode={FastImage.resizeMode.cover}
      />
      <BrandLogoWrapper>
        <FastImage
          style={{
            width: 55,
            height: 55,
          }}
          source={{ uri: offer.brand_logo_img_url }}
        />
      </BrandLogoWrapper>
      <OfferName>{offer.brand_name}</OfferName>
      <OfferAmount>
        <BoldLabel style={{ color: colors.dark }}>
          Earn{offer.commission_groups?.length ? ' Up to ' : ''}{' '}
          {getCashbackDisplay({ rewardType: offer.reward_type, maxOffer: offer.brand_max_customer_offer })} Cashback
        </BoldLabel>
      </OfferAmount>
      {offer.offer_type === FinfareOfferType.affiliate && offer.tracking_url ? (
        <ButtonWrapper>
          <Button
            type={ButtonTypes.MAGIC_BLUE_BUTTON}
            label="Activate & Shop Now"
            onPress={() => shopHandler({ offer })}
          />
        </ButtonWrapper>
      ) : (
        <PlaidLink />
      )}
      {offer.offer_type === FinfareOfferType.cardLinked && offer.brand_website && (
        <Pressable onPress={() => Linking.openURL(offer.brand_website)}>
          <BrandWebsiteText>{parseDomain({ url: offer.brand_website })}</BrandWebsiteText>
        </Pressable>
      )}
    </HeaderContainer>
    <Details offer={offer} />
  </>
);

export const FinfareOfferScreen = ({
  route,
}: {
  route: { params?: { offer?: ShoppingOffersType; brandId?: string } };
}) => {
  const { offer, brandId } = route.params || {};
  const [localOffer, setLocalOffer] = useState(offer);

  const {
    data: offerData,
    isFetching,
    isError,
  } = useShoppingOffers({ enabled: !!(!offer && brandId), brand_id: brandId });
  useEffect(() => {
    if (isError) goBack();
    if (!offerData?.pages?.[0]?.offers?.length) return;
    setLocalOffer(offerData.pages[0].offers[0]);
  }, [offerData, isError]);

  useAndroidBackButton();

  return (
    <ScreenWrapperContainer testID={FINFARE_OFFER_SCREEN_WRAPPER_ID}>
      <NavBarContainer
        leftIconOnPress={goBack}
        leftIconName={ICONS.ARROW_LEFT}
        title="Back"
        isTransparentBackground
        RightComp={() => (
          <View
            style={{
              width: 25,
            }}
          />
        )}
      />
      <TopPadding />
      <Wrapper>
        {localOffer === undefined || isFetching ? (
          <CoinLoader marginTop={200} />
        ) : (
          <OfferComponent offer={localOffer} />
        )}
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
