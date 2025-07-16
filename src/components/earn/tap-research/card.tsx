import React from 'react';
import { ActivityIndicator, ImageSourcePropType } from 'react-native';
import styled from 'styled-components/native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSelector } from 'react-redux';

// Selectors
import { selectIdVerified } from '../../../selectors/account';

// Components
import { Icon } from '../../icon';
import { AnimatedTouchable } from '../../animated-touchable';

// Constants
import { colors, spacing, typo, vars } from '../../../theme';
import { BANNER_SECTION_ID_DAILY_POOL } from '../../../constants/tests';
import { ICONS } from '../../../constants/icons';

// Hooks
import { useTapResearch } from '../../../providers/tap-research-provider';

// Utils
import { navigateTapResearch } from '../../../utils/earn';

// Types
import { WrapperRenderProp } from '../../../types/earn';

const InnerWrapper = styled.View`
  position: relative;
  border-radius: 10px;
  height: 100px;
  overflow: hidden;
  justify-content: center;
  background-color: ${({ theme }) => theme.colors.background7};
  border-radius: ${vars.borderRadius}px;
  padding: ${spacing.base * 3}px 0 ${spacing.base * 3.5}px ${spacing.base * 2}px;
  margin-right: ${spacing.base * 2}px;
  flex: 1;
`;

const HeaderText = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.large}px;
  font-family: ${typo.main.whyteRegular};
`;

const BottomDesc = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  margin-right: 4px;
  margin-left: 2px;
`;

const RightImage = styled.Image`
  height: 100px;
  width: 88px;
`;

type Props = {
  renderProp?: WrapperRenderProp;
  description?: string;
  image?: ImageSourcePropType;
};

export const TapResearchCard = ({ renderProp, description, image }: Props) => {
  const { isLoading, placement } = useTapResearch();
  const isIdVerified = useSelector(selectIdVerified);

  const handleCardPress = async () => navigateTapResearch({ placement, isIdVerified });

  if (renderProp) {
    return renderProp(handleCardPress);
  }

  return (
    <Animated.View entering={FadeInDown}>
      <AnimatedTouchable
        testID={BANNER_SECTION_ID_DAILY_POOL}
        onPress={handleCardPress}
        style={{
          marginHorizontal: spacing.base * 3,
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <InnerWrapper>
          <HeaderText>TapResearch</HeaderText>
          <BottomDesc>
            {description}
            {isLoading ? (
              <ActivityIndicator size={10} color={colors.magicBlue} />
            ) : (
              <Icon size={14} name={ICONS.ARROW_RIGHT} color={colors.magicBlue} />
            )}
          </BottomDesc>
        </InnerWrapper>
        <RightImage source={image} />
      </AnimatedTouchable>
    </Animated.View>
  );
};
