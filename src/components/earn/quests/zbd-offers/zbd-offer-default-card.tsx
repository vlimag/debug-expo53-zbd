import React, { memo } from 'react';
import styled from 'styled-components/native';
import { ImageSourcePropType } from 'react-native';

// Components
import { BoldLabel, PrimaryLabel } from '../../../atoms/styled-atoms/styled';
import { AnimatedTouchable } from '../../../animated-touchable';

// Utils
import { formatSats } from '../../../../utils/amounts';

// Constants
import { colors, spacing, typo, vars } from '../../../../theme';
import { RESIZE_CONTAIN } from '../../../../constants/image';

// Assets
import coin from '../../../../assets/images/earn/survey-coin.png';
import { QUEST_DEFAULT_CARD_WRAPPER_ID } from '../../../../constants/tests';

type ZbdOfferDefaultCardProps = {
  title: string;
  description: string;
  image: ImageSourcePropType;
  amountSats: number;
  onOfferClick: () => void;
};

const CardContainer = styled(AnimatedTouchable)`
  width: 100%;
  align-items: center;
  flex-direction: row;
  padding: ${spacing.base}px;
  justify-content: space-between;
  margin-bottom: ${spacing.base * 2}px;
  border-radius: ${vars.borderRadius * 2}px;
  background-color: ${({ theme }) => theme.colors.background8};
`;

const LeftSection = styled.View`
  flex-shrink: 1;
  align-items: center;
  flex-direction: row;
`;

const LogoWrapper = styled.View`
  width: 44px;
  height: 44px;
  border-radius: 10px;
  align-items: center;
  justify-content: center;
  margin-right: ${spacing.base * 1.2}px;
  margin-left: 8px;
`;

const LogoImg = styled.Image`
  width: 49px;
  height: 49px;
  border-radius: 6px;
`;

const TextContainer = styled.View`
  flex-shrink: 1;
  flex-direction: column;
  justify-content: center;
  padding-right: ${spacing.base}px;
`;

const TitleText = styled(PrimaryLabel)`
  font-size: ${typo.size.regular}px;
`;

const SubtitleText = styled(PrimaryLabel)`
  margin-top: 2px;
  font-size: ${typo.size.small}px;
`;

const SatsBadge = styled.View`
  width: 74px;
  height: 59px;
  align-items: center;
  justify-content: center;
  background-color: ${colors.lime};
  border-radius: ${vars.borderRadius}px;
`;

const CoinImg = styled.Image`
  width: 20px;
  height: 20px;
`;

const SatsText = styled(PrimaryLabel)`
  font-size: ${typo.size.small}px;
  color: ${colors.blackBlue};
`;

const SatsLabel = styled(PrimaryLabel)`
  font-size: ${typo.size.small}px;
  color: ${colors.blackBlue};
  margin-top: -4px;
`;

export const ZbdOfferDefaultCard = memo(
  ({ title, description, image, amountSats, onOfferClick }: ZbdOfferDefaultCardProps) => {
    return (
      <CardContainer onPress={onOfferClick} testID={QUEST_DEFAULT_CARD_WRAPPER_ID}>
        <LeftSection>
          {image && (
            <LogoWrapper>
              <LogoImg source={{ uri: image }} resizeMode={RESIZE_CONTAIN} />
            </LogoWrapper>
          )}
          <TextContainer>
            <TitleText numberOfLines={1}>{title}</TitleText>
            <SubtitleText numberOfLines={2}>{description}</SubtitleText>
          </TextContainer>
        </LeftSection>

        <SatsBadge>
          <CoinImg source={coin} resizeMode={RESIZE_CONTAIN} />
          <SatsText>
            <BoldLabel style={{ color: colors.blackBlue }}>{formatSats(String(amountSats))}</BoldLabel>
          </SatsText>
          <SatsLabel>sats</SatsLabel>
        </SatsBadge>
      </CardContainer>
    );
  }
);
