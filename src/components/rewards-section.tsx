import FastImage from '@d11/react-native-fast-image';
import React from 'react';
import { View } from 'react-native';
import styled from 'styled-components/native';

// Constants
import { RESIZE_CONTAIN } from '../constants/image';
import { spacing, typo, vars } from '../theme';

// Hooks
import { OFFERS_ACTIVITY_ROUTE } from '../constants/routes';
import { useScreen } from '../hooks/useScreen';

// Components
import { AnimatedTouchable } from './animated-touchable';
import { BoldLabel } from './atoms/styled-atoms/styled';
import { ActivityButton } from './nav-bar/activity';

// Assets
import btcHearts from '../assets/images/btc-hearts.png';

//  Utils
import { navigate } from '../router/navigation-service';

const Wrapper = styled(AnimatedTouchable)<{ $screenWidth: number }>`
  width: ${({ $screenWidth }) => $screenWidth - 48}px;
  height: auto;
  overflow: hidden;
  padding: 0 17px ${spacing.base}px;
  border-radius: ${vars.borderRadius * 1.5}px;
  background-color: ${({ theme }) => theme.colors.background8};
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin: 0px 24px;
`;

const HeartImage = styled(FastImage)`
  width: 90px;
  height: 90px;
`;

const Title = styled(BoldLabel)`
  font-size: ${typo.size.medium}px;
`;

const ButtonWrapper = styled.View`
  overflow: hidden;
  margin-top: 10px;
  align-self: flex-start;
`;

export const RewardsSection = () => {
  const { screenWidth } = useScreen();

  return (
    <Wrapper $screenWidth={screenWidth} onPress={() => navigate(OFFERS_ACTIVITY_ROUTE)}>
      <View>
        <Title>Stacked a bunch of sats?</Title>
        <ButtonWrapper>
          <ActivityButton />
        </ButtonWrapper>
      </View>
      <HeartImage source={btcHearts} resizeMode={RESIZE_CONTAIN} />
    </Wrapper>
  );
};
