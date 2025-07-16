import React, { ReactNode } from 'react';
import { View, ViewStyle } from 'react-native';
import styled from 'styled-components/native';
import FastImage from 'react-native-fast-image';

// Utils
import { navigate } from '../router/navigation-service';

// Assets
import friendsBanner from '../assets/images/referrals/fatties.png';

// Components
import { PrimaryLabel } from './atoms/styled-atoms/styled';
import { AnimatedTouchable } from './animated-touchable';

// Constants
import { DARK_THEME } from '../constants/themes';
import { AFFILIATE_ROUTE } from '../constants/routes';
import { spacing, colors, typo } from '../theme';

// Hooks
import { useScreen } from '../hooks/useScreen';
import { SETTINGS_AFFILIATE_WRAPPER_ID } from '../constants/tests';

type Props = {
  addon?: ReactNode;
  pressable?: boolean;
  styles?: ViewStyle;
};

const Container = styled.View`
  border-radius: ${spacing.base}px;
  background-color: ${({ theme }) => (theme.type === DARK_THEME ? theme.colors.background7 : colors.white)};
  overflow: hidden;
  padding: ${spacing.base * 3}px;
`;

const Title = styled(PrimaryLabel)`
  font-size: 29px;
  line-height: 31px;
`;

const Description = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
  margin-top: ${spacing.base}px;
`;

const DescriptionBold = styled(Description)`
  font-family: ${typo.main.whyteBold};
`;

const Image = styled(FastImage)`
  position: absolute;
  top: 0px;
  right: 0px;
`;

export const ReferralBanner = ({ addon, pressable, styles }: Props) => {
  const { screenWidth } = useScreen();
  const friendsBannerWidth = screenWidth * 0.3365;

  const handleNavigateAffiliate = () => navigate(AFFILIATE_ROUTE);

  let children = null;

  children = (
    <>
      <Title>Friends with{'\n'}Benefits</Title>
      <Description>
        Invite a friend and get a {'\n'}
        <DescriptionBold>20% match</DescriptionBold> of their earnings!{'\n\n'}Invite 5 friends and get a{' '}
        <DescriptionBold>30% match</DescriptionBold>!
      </Description>
      <Image source={friendsBanner} style={{ width: friendsBannerWidth, height: friendsBannerWidth }} />
    </>
  );

  const secondChildren = (
    <View style={styles}>
      {addon}
      <Container>{children}</Container>
    </View>
  );

  if (pressable) {
    return (
      <AnimatedTouchable
        testID={SETTINGS_AFFILIATE_WRAPPER_ID}
        style={{ width: '100%' }}
        activeOpacity={0.93}
        onPress={handleNavigateAffiliate}
      >
        {secondChildren}
      </AnimatedTouchable>
    );
  }
  return secondChildren;
};
