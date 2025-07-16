import React from 'react';
import styled from 'styled-components/native';
import Animated, { FadeInDown } from 'react-native-reanimated';

// Components
import { AnimatedTouchable } from '../animated-touchable';
import { Icon } from '../icon';
import { Button } from '../atoms/button';

// Constants
import { spacing, typo, vars, colors } from '../../theme';
import { RESIZE_CONTAIN } from '../../constants/image';
import { SUPPORT_ROUTE } from '../../constants/routes';
import { ICONS, REMIX } from '../../constants/icons';
import { PRIMARY_BUTTON } from '../../constants/buttons';

// Assets
import WorldImg from '../../assets/images/earn/world.png';
// Router
import { navigate } from '../../router/navigation-service';

const Wrapper = styled(AnimatedTouchable)`
  margin-left: ${spacing.base * 3}px;
  margin-right: ${spacing.base * 3}px;
  margin-top: ${spacing.base * 2}px;
`;

const InnerWrapper = styled.View`
  padding: 22px ${spacing.base * 3}px;
  position: relative;
  border-radius: ${vars.borderRadius}px;
  background-color: ${({ theme }) => theme.colors.background7};
`;

const Title = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.regular};
  font-size: 22px;
  line-height: 25px;
  margin-left: 9px;
  margin-right: 20px;
  flex: 1;
`;

const BottomDesc = styled.Text`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteRegular};
  margin-right: 4px;
  padding-left: 3px;
`;

const TitleWrapper = styled.View`
  flex-direction: row;
`;

const BottomDescContainer = styled.View`
  flex-direction: row;
  align-items: center;
  margin-top: ${spacing.base}px;
`;

const IconArrow = styled(Icon)`
  position: relative;
  top: 1px;
`;

const WorldImage = styled.Image`
  padding-left: ${spacing.base * 2}px;
  padding-right: ${spacing.base * 2}px;
  width: 47px;
  height: 43px;
`;

const ButtonWrapper = styled(Button)`
  padding-top: 13px;
  padding-bottom: 13px;
  border-radius: 4px;
`;

type Props = {
  retryButton?: Boolean;
  onRetry?: () => void;
  noFeaturesLoaded?: Boolean;
};

export const EarnUnavailable = ({ retryButton, onRetry, noFeaturesLoaded }: Props) => {
  return (
    <Animated.View entering={FadeInDown}>
      <Wrapper onPress={() => navigate(SUPPORT_ROUTE)}>
        <InnerWrapper>
          <TitleWrapper>
            <WorldImage source={WorldImg} resizeMode={RESIZE_CONTAIN} />
            <Title>{`Oops, we’re unable to load ${noFeaturesLoaded ? 'any' : 'earn'} features`}</Title>
          </TitleWrapper>
          <BottomDescContainer>
            {retryButton ? (
              <ButtonWrapper label="Retry" onPress={onRetry} type={PRIMARY_BUTTON} />
            ) : (
              <>
                <BottomDesc>Contact customer support</BottomDesc>
                <IconArrow name={ICONS.RMX_ARROW_RIGHT} type={REMIX} color={colors.magicBlue} size={16} />
              </>
            )}
          </BottomDescContainer>
        </InnerWrapper>
      </Wrapper>
    </Animated.View>
  );
};
