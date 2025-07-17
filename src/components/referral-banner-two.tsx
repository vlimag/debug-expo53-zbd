import FastImage from '@d11/react-native-fast-image';
import React, { ReactNode } from 'react';
import { View, ViewStyle } from 'react-native';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';

// Utils
import { navigate } from '../router/navigation-service';

// Assets
import friendsBanner from '../assets/images/referrals/fatties-2.png';
import zbdLogoDark from '../assets/images/zbd-sparkles-dark.png';
import zbdLogoLight from '../assets/images/zbd-sparkles-light.png';

// Constants
import { AFFILIATE_ROUTE } from '../constants/routes';
import { DARK_THEME } from '../constants/themes';
import { colors, spacing, typo } from '../theme';

// Hooks
import { SETTINGS_AFFILIATE_WRAPPER_ID } from '../constants/tests';
import { useScreen } from '../hooks/useScreen';

// Selectors
import { selectTheme } from '../selectors/theme';

// Hookes
import { useAds } from '../hooks/query/useAds';

// Components
import { AnimatedTouchable } from './animated-touchable';
import { Button } from './atoms/button';
import { PrimaryLabel } from './atoms/styled-atoms/styled';

// Types
import { ButtonTypes } from '../types/components/atoms/button';

type Props = {
  addon?: ReactNode;
  pressable?: boolean;
  buttonCta?: boolean;
  styles?: ViewStyle;
};

const Container = styled.View`
  border-radius: ${spacing.base}px;
  background-color: ${({ theme }) =>
    theme.type === DARK_THEME ? theme.colors.background7 : colors.white};
  padding: ${spacing.base * 3}px;
`;

const TitleWrapper = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: start;
  margin-bottom: -${spacing.base * 3}px;
  position: relative;
`;

const Title = styled(PrimaryLabel)`
  font-size: 23px;
  line-height: 26px;
  font-family: ${typo.main.whyteBold};
`;

const Description = styled(PrimaryLabel)`
  font-size: ${typo.size.middle}px;
`;

const DescriptionBold = styled(Description)`
  font-family: ${typo.main.whyteBold};
`;

const ImageTwo = styled(FastImage)`
  top: -40px;
`;

const ZbdImage = styled(FastImage)`
  top: -4px;
  left: -2px;
`;

const TitleInnerWrapper = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  position: relative;
`;

const FwbBannerImage = styled(FastImage)`
  margin: 0 auto;
  margin-top: ${spacing.base * 2}px;
`;

export const ReferralBannerTwo = ({ addon, pressable, buttonCta, styles }: Props) => {
  const { screenWidth } = useScreen();
  const friendsBannerWidth = screenWidth * 0.3248;
  const logoWidth = screenWidth * 0.17;
  const bannerWidth = screenWidth * 0.7626;

  const { data: adsConfig } = useAds();

  const handleNavigateAffiliate = () => navigate(AFFILIATE_ROUTE);
  const theme = useSelector(selectTheme);

  const children = (
    <>
      <TitleWrapper>
        <View>
          <TitleInnerWrapper>
            <ZbdImage
              source={theme.type === DARK_THEME ? zbdLogoLight : zbdLogoDark}
              style={{ width: logoWidth, height: logoWidth / 3.2 }}
            />
            <Title>Friends</Title>
          </TitleInnerWrapper>
          <Title>with Benefits</Title>
        </View>
        <ImageTwo
          source={friendsBanner}
          style={{ width: friendsBannerWidth, height: friendsBannerWidth / 1.526 }}
        />
      </TitleWrapper>
      <Description>
        Get a <DescriptionBold>20% match</DescriptionBold> of your friends earnings! Invite 5
        friends and get a <DescriptionBold>30% match</DescriptionBold>!
      </Description>
      {adsConfig?.fwb_banner_img && (
        <FwbBannerImage
          source={{ uri: adsConfig?.fwb_banner_img }}
          style={{ width: bannerWidth, height: bannerWidth / 5.21 }}
        />
      )}
      {buttonCta && (
        <Button
          type={ButtonTypes.MAGIC_BLUE_BUTTON}
          wrapperStyles={{ marginTop: spacing.base * 2.5 }}
          label='Invite friends'
          onPress={handleNavigateAffiliate}
        />
      )}
    </>
  );

  const nonPressableComponent = (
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
        {nonPressableComponent}
      </AnimatedTouchable>
    );
  }
  return nonPressableComponent;
};
