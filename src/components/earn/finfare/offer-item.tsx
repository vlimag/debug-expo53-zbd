import React, { useCallback } from 'react';
import styled, { useTheme } from 'styled-components/native';
import FastImage from '@d11/react-native-fast-image';

// Components
import { AnimatedTouchable } from '../../animated-touchable';
import { PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { Button } from '../../atoms/button';
import { Icon } from '../../icon';

// Constants
import { colors, spacing, typo, vars, screenWidth } from '../../../theme';
import { FinfareOfferType, FinfareRewardType } from '../../../constants/shopping';
import { SHOPPING_OFFER_ROUTE } from '../../../constants/routes';
import { MAGIC_BLUE_BUTTON } from '../../../constants/buttons';
import { LIGHT_THEME } from '../../../constants/themes';
import { ICONS, REMIX } from '../../../constants/icons';

// Utils
import { navigate } from '../../../router/navigation-service';
import { truncate } from '../../../utils/string';
import { getCashbackDisplay } from '../../../utils/shopping';

// Types
import { ShoppingOffersType } from '../../../types/shopping/offers';

// Analytics
import { trackOpenFinfareOfferScreen } from '../../../analytics/mixpanel/events';

const Wrapper = styled.View<{ $customWidth?: number }>`
  position: relative;
  display: flex;
  flex-direction: row;
  background-color: ${({ theme }) => (theme.type === LIGHT_THEME ? colors.white : colors.offDark3)};
  border-radius: ${spacing.base}px;
  margin: 7px 0;
  gap: 14px;
  padding: 15px 12px;
  justify-content: justify-start;
  width: ${({ $customWidth }) => $customWidth || screenWidth - 50}px;
  align-items: center;
`;

const ImageWrapper = styled.View`
  width: 52px;
  height: 52px;
  justify-content: center;
  position: relative;
`;

const Title = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteBold};
  max-height: ${typo.size.middle * 3}px;
`;

const Body = styled.View`
  gap: 5px;
`;

const CashbackWrapper = styled.View`
  align-self: flex-start;
`;

const CashbackAmountWrapper = styled.View`
  justify-content: center;
  align-items: center;
  flex-direction: row;
  background-color: ${colors.lime};
  padding: 4px 8px;
  border-radius: ${vars.borderRadius}px;
  gap: 5px;
`;

const CashbackAmountLabel = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
  line-height: ${typo.size.medium2}px;
  color: ${colors.black};
  font-family: ${typo.main.bold};
`;

const CashbackAmount = ({
  rewardType,
  offerType,
  maxOffer,
  commissionGroups,
}: {
  offerType: FinfareOfferType;
  rewardType: FinfareRewardType;
  maxOffer: number;
  commissionGroups: boolean;
}) => {
  const theme = useTheme();
  return (
    <CashbackWrapper>
      <CashbackAmountWrapper>
        <Icon
          name={offerType === FinfareOfferType.cardLinked ? ICONS.RMX_BANK_CARD_LINE : ICONS.RMX_GLOBAL_LINE}
          size={13}
          color={theme.colors.listItemIcon}
          type={REMIX}
        />
        <CashbackAmountLabel>{`${commissionGroups ? 'Up to ' : ''}${getCashbackDisplay({
          rewardType,
          maxOffer,
        })} Cashback`}</CashbackAmountLabel>
      </CashbackAmountWrapper>
    </CashbackWrapper>
  );
};

export const FinfareOfferItem = ({ item, customWidth }: { item: ShoppingOffersType; customWidth?: number }) => {
  const onPressHandler = useCallback(() => {
    trackOpenFinfareOfferScreen({ offer_name: item.name, brand_name: item.brand_name, offer_url: item.tracking_url });
    navigate(SHOPPING_OFFER_ROUTE, { offer: item });
  }, [item]);

  if (!item) return null;

  return (
    <AnimatedTouchable onPress={onPressHandler}>
      <Wrapper $customWidth={customWidth}>
        <ImageWrapper>
          <FastImage
            style={{
              width: 52,
              height: 52,
              borderRadius: 52,
            }}
            source={{
              uri: item.brand_logo_img_url,
            }}
          />
        </ImageWrapper>
        <Body>
          <Title>{truncate(item.brand_name, 20)}</Title>
          <CashbackAmount
            commissionGroups={!!item.commission_groups?.length}
            rewardType={item.reward_type}
            maxOffer={item.customer_offer}
            offerType={item.offer_type}
          />
        </Body>
        <Button
          wrapperStyles={{
            position: 'absolute',
            right: 12,
            height: 37,
            width: 82,
            paddingVertical: 5,
            paddingHorizontal: 5,
          }}
          type={MAGIC_BLUE_BUTTON}
          label="Earn"
          onPress={onPressHandler}
        />
      </Wrapper>
    </AnimatedTouchable>
  );
};
