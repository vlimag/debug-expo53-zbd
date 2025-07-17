import FastImage from '@d11/react-native-fast-image';
import numeral from 'numeral';
import React, { useCallback, useState } from 'react';
import styled from 'styled-components/native';

// Components
import { AnimatedTouchable } from '../../animated-touchable';
import { PrimaryLabel } from '../../atoms/styled-atoms/styled';
import { Icon } from '../../icon';

// Constants
import { ADGATE_SCREEN_SWITCH_OPTIONS } from '../../../constants/adgate';
import { ICONS, REMIX } from '../../../constants/icons';
import { ADGATE_OFFER_ROUTE } from '../../../constants/routes';
import { colors, spacing, typo } from '../../../theme';

// Utils
import { navigate } from '../../../router/navigation-service';
import { daysLeft } from '../../../utils/datetime';
import { addPlural } from '../../../utils/string';

// Assets
import placeholderImage from '../../../assets/images/earn/bitlabs-survey-box.png';
import promotional from '../../../assets/images/earn/promotional.png';
import coin from '../../../assets/images/earn/survey-coin.png';

// Types
import { AdgateOffer } from '../../../types/earn/adgate';

// Hooks
import { useScreen } from '../../../hooks/useScreen';

const Wrapper = styled.Pressable<{ $screenWidth: number }>`
  position: relative;
  display: flex;
  flex-direction: row;
  background-color: ${colors.white};
  border-radius: ${spacing.base}px;
  margin: 7px 0;
  gap: 14px;
  padding: 7px 8px 7px 14px;
  justify-content: space-between;
  width: ${({ $screenWidth }) => $screenWidth - 50}px;
  align-items: center;
`;

const ImageWrapper = styled.View`
  width: 50px;
  height: 50px;
  justify-content: center;
  position: relative;
`;

const OfferLabelWrapper = styled.View<{ $screenWidth: number }>`
  width: ${({ $screenWidth }) => $screenWidth - 206}px;
  justify-content: center;
  gap: 3px;
`;

const EarnDetails = styled.View`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 56px;
  border-radius: ${spacing.base}px;
  border: 1px solid #000;
  padding: 5px;
`;

const Title = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteBold};
  max-height: ${typo.size.middle * 3}px;
  color: ${colors.dark};
`;

const Description = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
  color: ${colors.dark};
`;

const SatsAmount = styled(PrimaryLabel)<{ $fontSize?: number }>`
  margin-top: 4px;
  font-size: ${({ $fontSize }) => $fontSize || typo.size.middle}px;
  font-family: ${typo.main.whyteBold};
  color: ${colors.dark};
`;

const Sats = styled(PrimaryLabel)`
  font-size: ${typo.size.tiny}px;
  color: ${colors.dark};
`;

const PromotionalImg = styled(FastImage)`
  width: 17px;
  height: 17px;
  position: absolute;
  z-index: 100;
  top: -8px;
  left: -8px;
`;

const TopWarning = styled.View`
  position: absolute;
  top: -14px;
  left: -24px;
  z-index: 100;
  border-radius: ${spacing.base}px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: ${spacing.base / 2}px ${spacing.base}px ${spacing.base / 2}px;
  background-color: ${colors.red3};
  gap: 2px;
  width: 66px;
  height: 17px;
`;

const TopWarningLabel = styled(PrimaryLabel)`
  color: white;
  font-size: 9px;
  line-height: 11px;
`;

export const AdgateOfferItem = ({
  item,
  location,
  instantPayment,
}: {
  item: AdgateOffer;
  location: string;
  instantPayment: boolean;
}) => {
  const { screenWidth } = useScreen();
  const [titleRows, setTitleRows] = useState<number | null>(null);
  const totalAmount =
    location === ADGATE_SCREEN_SWITCH_OPTIONS.NEW_GAMES
      ? item.total_promotional_points
        ? item.total_promotional_points
        : item.total_points
      : item.completed
      ? item.points
      : Number(item.total_pending_points) + Number(item.points);
  const onTitleRender = (event) => {
    if (titleRows !== event.nativeEvent.lines?.length) setTitleRows(event.nativeEvent.lines.length);
  };

  if (!item) return null;

  const amountFontSize = (amount: number) => {
    switch (true) {
      case amount < 10000:
        return typo.size.middle;
      case amount < 100000:
        return typo.size.tiny;
      case amount < 1000000:
        return typo.size.nano;
      case amount < 10000000:
        return typo.size.pico;
      default:
        return typo.size.middle;
    }
  };

  const OfferLabel = useCallback(
    () => (
      <OfferLabelWrapper $screenWidth={screenWidth}>
        {!!item.anchor && (
          <Title onTextLayout={onTitleRender} numberOfLines={2}>
            {item.anchor}
          </Title>
        )}
        {!!item.description && (
          <Description numberOfLines={titleRows === 2 ? 2 : 3}>{item.description}</Description>
        )}
      </OfferLabelWrapper>
    ),
    [titleRows, item.anchor],
  );

  const onPressHandler = () => {
    navigate(ADGATE_OFFER_ROUTE, { item, instantPayment });
  };

  return (
    <AnimatedTouchable>
      <Wrapper $screenWidth={screenWidth} onPress={onPressHandler}>
        <ImageWrapper>
          {!!item.total_promotional_points && <PromotionalImg source={promotional} />}
          <FastImage
            style={{
              width: 50,
              height: 50,
              borderRadius: spacing.base,
            }}
            source={{
              uri: item.icon_url || placeholderImage,
            }}
          />
        </ImageWrapper>
        <OfferLabel />
        <EarnDetails>
          {!!item.hours_left && (
            <TopWarning>
              <Icon name={ICONS.RMX_TIME_FILL} type={REMIX} size={9} color={colors.white} />
              <TopWarningLabel>{daysLeft(item.hours_left)}</TopWarningLabel>
            </TopWarning>
          )}
          <FastImage
            style={{
              width: 20,
              height: 21,
            }}
            source={coin}
          />
          <SatsAmount $fontSize={amountFontSize(totalAmount as number)}>
            {numeral(totalAmount).format('0,0')}
          </SatsAmount>
          <Sats>{addPlural('sat', totalAmount)}</Sats>
        </EarnDetails>
      </Wrapper>
    </AnimatedTouchable>
  );
};
