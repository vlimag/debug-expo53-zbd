import React from 'react';
import styled, { useTheme } from 'styled-components/native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import FastImage from '@d11/react-native-fast-image';

// Components
import { Icon } from '../icon';
import { AnimatedTouchable as AnimatedTouchableDefault } from '../animated-touchable';
import { TimeLeftCard } from '../time-left-card';

// Constants
import { colors, spacing, typo, vars } from '../../theme';
import { ICONS } from '../../constants/icons';

// Assets
import bitcoinSideways from '../../assets/images/bitcoin-sideways.png';

// Types
import { EarnPromo } from '../../types/earn-promo';

const InnerWrapper = styled.View`
  position: relative;
  overflow: hidden;
`;

const TextWrapper = styled.View`
  padding: 10px 0px 0px 14px;
`;

const Description = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  font-size: ${typo.size.regular}px;
  margin-bottom: 8px;
`;

const BoldText = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteBold};
`;

const ActionWrapper = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 4px;
  margin-top: 7px;
`;

const BonusWrapper = styled.View<{ $backgroundColor: string }>`
  flex-direction: row;
  align-items: center;
  padding: 3px 10px 3px 4px;
  border-radius: 40px;
  background: ${({ $backgroundColor }) => $backgroundColor};
  align-self: flex-start;
`;

const BonusText = styled.Text`
  color: ${colors.black};
  font-size: ${typo.size.tiny}px;
  font-family: ${typo.main.regular};
`;

const BonusTextBold = styled(BonusText)`
  font-family: ${typo.main.bold};
`;

const BitcoinSideways = styled(FastImage)`
  width: 20px;
  height: 21px;
  margin-right: 5px;
  position: relative;
  top: -1px;
`;

const TimeLeftCardWrapper = styled(TimeLeftCard)`
  top: -8px;
  height: 17px;
`;

const AnimatedTouchable = styled(AnimatedTouchableDefault)`
  border-radius: ${vars.borderRadius}px;
  margin: 0 ${spacing.base * 3}px;
  height: 140px;
  position: relative;
  background-color: ${({ $theme }) => $theme.colors.background7};
`;

type Props = {
  onClick: () => void;
  testId?: string;
  accessibilityLabel: string;
  data: EarnPromo;
  firstTextCta: string;
  secondTextCta: string;
  onFinish: () => void;
  onCloseBanner?: () => void;
};

export const PromoCard = ({
  onClick,
  testId,
  accessibilityLabel,
  data = {} as EarnPromo,
  firstTextCta,
  secondTextCta,
  onFinish,
}: Props) => {
  const theme = useTheme();
  const { bonus, color, endDate } = data;

  return (
    <Animated.View entering={FadeInDown}>
      <AnimatedTouchable onPress={onClick} $theme={theme}>
        <TimeLeftCardWrapper endDate={endDate} small onFinish={onFinish} />
        <InnerWrapper $theme={theme} activeOpacity={1} testID={testId} accessibilityLabel={accessibilityLabel}>
          <TextWrapper>
            <Description>{firstTextCta}</Description>
            <BonusWrapper $backgroundColor={color || colors.white}>
              <BitcoinSideways source={bitcoinSideways} />
              <BonusTextBold>{bonus}x </BonusTextBold>
              <BonusText>bonus rewards</BonusText>
            </BonusWrapper>
            <ActionWrapper>
              <BoldText>{secondTextCta}</BoldText>
              <Icon size={14} name={ICONS.ARROW_RIGHT} color={colors.magicBlue} />
            </ActionWrapper>
          </TextWrapper>
        </InnerWrapper>
      </AnimatedTouchable>
    </Animated.View>
  );
};
