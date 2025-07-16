import React, { memo, useMemo } from 'react';
import styled from 'styled-components/native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useTheme } from 'styled-components';

// Constants
import { colors, spacing, vars } from '../../../../theme';
import { ICONS, REMIX } from '../../../../constants/icons';
import { LIGHT_THEME } from '../../../../constants/themes';

// Components
import { BoldLabel, PrimaryLabel } from '../../../atoms/styled-atoms/styled';
import { AnimatedTouchable } from '../../../animated-touchable';
import { Icon } from '../../../icon';

// Assets
import btcSideways from '../../../../assets/images/bitcoin-sideways.png';

// Utils
import { formatSats } from '../../../../utils/amounts';
import { truncate } from '../../../../utils/string';

// Types
import { ZbdOfferType } from '../../../../types/earn/zbd-offers';

const OutterCardContainer = styled(AnimatedTouchable)`
  padding-top: ${spacing.base * 1.3}px;
`;

const CardContainer = styled.View`
  width: 100%;
  overflow: hidden;
  border-radius: ${vars.borderRadius}px;
  background-color: ${({ theme }) => theme.colors.background8};
`;

const InnerCardContainer = styled.View`
  background-color: ${({ theme }) => theme.colors.background8};
  padding: ${spacing.base * 1.5}px;
  justify-content: space-between;
  flex-direction: row;
  align-items: center;
  position: relative;
`;

const OfferInfo = styled.View`
  flex-direction: row;
  align-items: center;
`;

const BrandLogo = styled.Image`
  width: 49px;
  height: 49px;
  border-radius: 6px;
  margin-right: 8px;
`;

const TextContainer = styled.View`
  flex-direction: column;
  flex: 1;
`;

const OfferTitle = styled(PrimaryLabel)`
  font-weight: 600;
  font-size: 16px;
`;

const OfferSubtitle = styled(PrimaryLabel)`
  font-size: 14px;
  margin-top: 2px;
`;

const ProgressContainer = styled.View`
  padding: 8px 12px;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background-color: ${colors.lime};
`;

const SatsContainer = styled.View`
  padding: 6px 10px;
  align-items: center;
  flex-direction: row;
  justify-content: center;
  background-color: ${colors.lime};
`;

const CoinAndSatsWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  margin-right: 8px;
`;

const BtcImage = styled.Image`
  width: 16px;
  height: 16px;
  margin-right: 4px;
`;

const SatsText = styled(PrimaryLabel)`
  font-weight: 600;
  color: ${colors.blackBlue};
`;

const ProgressBarWrapper = styled.View`
  flex: 1;
  height: 10px;
  margin: 0 8px;
  overflow: hidden;
  border-radius: 8px;
  background-color: ${colors.white};
`;

const ProgressBarFill = styled.View<{ fillPercent: number }>`
  height: 100%;
  border-radius: 8px;
  background-color: ${colors.blackBlue};
  width: ${({ fillPercent }) => `${fillPercent || 0}%`};
`;

const BannerContainer = styled.View<{ $bg: string }>`
  top: 0px;
  right: 8px;
  z-index: 200;
  padding: 4px 8px;
  position: absolute;
  flex-direction: row;
  align-items: center;
  border-radius: 12px;
  justify-content: center;
  background-color: ${({ $bg }) => $bg || colors.magicBlue};
`;

const BannerText = styled.Text`
  color: ${({ $color }) => $color || colors.white};
  font-weight: 500;
  font-size: 10px;
`;

const BannerComponent = memo(
  ({ isUserCompleted, deadlineDays }: { isUserCompleted: boolean; deadlineDays: number }) => {
    const theme = useTheme();
    return isUserCompleted || deadlineDays ? (
      <BannerContainer $bg={isUserCompleted ? theme.colors.textPrimary : colors.magicBlue}>
        {isUserCompleted && (
          <Icon
            name={ICONS.RMX_CHECKBOX_FILL}
            type={REMIX}
            color={theme.type === LIGHT_THEME ? colors.lime : colors.magicBlue}
            size={14}
          />
        )}
        <BannerText $color={isUserCompleted ? theme.colors.background : colors.white}>
          {isUserCompleted ? ' Completed' : `${deadlineDays} days remaining`}
        </BannerText>
      </BannerContainer>
    ) : null;
  }
);

type OfferCardProps = {
  offer: ZbdOfferType;
  isUserOffer?: boolean;
  isHotOffer?: boolean;
  onOfferClick: () => void;
  animatedIndex?: number;
};

export const ZbdOfferBannerCard = memo(
  ({ offer, isHotOffer, isUserOffer, onOfferClick, animatedIndex }: OfferCardProps) => {
    const {
      creativeFileUrl: brandLogo,
      headline: offerTitle,
      shortDescription: offerSubtitle,
      reward: totalRewardStr,
      events = [],
    } = offer || {};

    const totalReward = Number(totalRewardStr) || 0;

    const userSats = useMemo(() => {
      return events.reduce((acc, evt) => {
        const isCompleted = evt.isUserCompleted && evt.rewardStatus !== 'Rejected';
        return isCompleted ? acc + (evt.reward || 0) : acc;
      }, 0);
    }, [events]);

    const progress = totalReward > 0 ? Math.min(userSats / totalReward, 1) : 0;

    const isUserCompleted = !events?.length ? offer?.isUserCompleted : events?.every((evt) => evt.isUserCompleted);
    const deadlineDays = offer?.deadlineDays;

    return (
      <Animated.View entering={FadeInUp.delay((animatedIndex || 0) * 100)} style={{ opacity: animatedIndex }}>
        <OutterCardContainer onPress={onOfferClick}>
          {isHotOffer && (
            <BannerContainer>
              <BannerText>{isHotOffer ? '🔥 Hot quest!' : 'Hot quest!'}</BannerText>
            </BannerContainer>
          )}
          {!isHotOffer && BannerComponent ? (
            <BannerComponent isUserCompleted={isUserCompleted} deadlineDays={deadlineDays} />
          ) : null}

          <CardContainer>
            <InnerCardContainer>
              <OfferInfo>
                {brandLogo && <BrandLogo source={{ uri: brandLogo }} />}
                <TextContainer>
                  <OfferTitle numberOfLines={1}>{truncate(offerTitle, 20)}</OfferTitle>
                  <OfferSubtitle numberOfLines={2}>{offerSubtitle}</OfferSubtitle>
                </TextContainer>
              </OfferInfo>
            </InnerCardContainer>
            {events.length && isUserOffer ? (
              <ProgressContainer>
                <CoinAndSatsWrapper>
                  <BtcImage source={btcSideways} />
                  <SatsText>
                    <BoldLabel style={{ color: colors.blackBlue }}>{formatSats(String(userSats))}</BoldLabel> sats
                  </SatsText>
                </CoinAndSatsWrapper>

                <ProgressBarWrapper>
                  <ProgressBarFill fillPercent={progress * 100} />
                </ProgressBarWrapper>

                <SatsText>
                  <BoldLabel style={{ color: colors.blackBlue }}>{formatSats(String(totalReward))}</BoldLabel> sats
                </SatsText>
              </ProgressContainer>
            ) : (
              <SatsContainer>
                <BtcImage source={btcSideways} />
                <SatsText>
                  <BoldLabel style={{ color: colors.blackBlue }}>{formatSats(String(totalRewardStr))}</BoldLabel> sats
                </SatsText>
              </SatsContainer>
            )}
          </CardContainer>
        </OutterCardContainer>
      </Animated.View>
    );
  }
);
