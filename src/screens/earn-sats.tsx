/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useEffect, useState } from 'react';
import styled from 'styled-components/native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { ScrollView } from 'react-native-gesture-handler';

// Utils
import { navigate } from '../router/navigation-service';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Components
import { Button } from '../components/atoms/buttons/button';

// Actions
import { setHasRenderedScreen } from '../actions/events';
import { setIsFromOnboarding } from '../actions/app-setting';

// Analytics
import { trackClickStartEarning } from '../analytics/mixpanel/events';

// Constants
import { typo, colors, spacing } from '../theme';
import { RESIZE_CONTAIN } from '../constants/image';
import { HOME_ROUTE } from '../constants/routes';
import { ONBOARDING_STEPS } from '../constants/analytics';
import { ONBOARDING_EARNING_SCREEN_BTN } from '../constants/tests';

// Assets
import earnSats1 from '../assets/images/auth/earn1.png';
import btcImg from '../assets/images/auth/onebitcoinsats.png';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { useScreen } from '../hooks/useScreen';

const Wrapper = styled(Animated.View)`
  flex: 1;
  padding: 0px 30px 70px 30px;
`;

const Header = styled.Text`
  font-size: 32px;
  color: ${colors.offBlack2};
  font-family: ${typo.main.whyteRegular};
  letter-spacing: 1px;
  text-align: center;
  line-height: 36px;
  margin: ${spacing.base * 2}px 0 ${spacing.base}px;
`;

const SectionTitle = styled(Header)`
  font-size: ${typo.size.large2}px;
  font-family: ${typo.main.whyteRegular};
  margin-bottom: ${spacing.base}px;
  margin-top: ${spacing.base * 4}px;
`;

const Desc = styled.Text`
  font-family: ${typo.main.whyteRegular};
  text-align: center;
  margin: ${spacing.base * 2}px;
  color: ${colors.offBlack2};
  font-size: ${typo.size.medium}px;
`;

const BottomDescription = styled(Desc)`
  margin: 8px;
`;

const BoldDesc = styled(Desc)`
  font-family: ${typo.main.whyteBold};
`;

const Image = styled.Image`
  width: 100%;
  height: ${({ $height }) => $height || 0}px;
  margin-bottom: ${spacing.base}px;
  margin-top: ${spacing.base}px;
`;

type Props = {
  handleTrackStep: (name: string, stepIfFullOnboarding: number) => void;
  onOnboardingFinished: () => void;
};

export const EarnSatsScreen = ({ handleTrackStep, onOnboardingFinished }: Props) => {
  const { screenWidth } = useScreen();
  const [btcImageHeight, setBtcImageHeight] = useState(0);
  const dispatch = useAppDispatch();
  useAndroidBackButton();

  useEffect(() => {
    const { width: btcImageWidth, height: btcImageHeight } = Image.resolveAssetSource(btcImg);
    setBtcImageHeight((btcImageHeight * (screenWidth - spacing.base * 6)) / btcImageWidth);
    dispatch(setIsFromOnboarding(true));
  }, []);

  const handleNext = () => {
    onOnboardingFinished();
    trackClickStartEarning();
    navigate(HOME_ROUTE);
    dispatch(setHasRenderedScreen());
    handleTrackStep(ONBOARDING_STEPS.SATS_EXPLAINER, 6);
  };

  return (
    <ScrollView>
      <Wrapper entering={FadeInDown}>
        <Header>{'On ZBD you Earn\nSats'}</Header>
        <Image source={btcImg} $height={btcImageHeight} resizeMode={RESIZE_CONTAIN} />
        <Desc>{`Sats are tiny units of Bitcoin,\njust like cents to a dollar.`}</Desc>
        <SectionTitle>{`How do I earn?`}</SectionTitle>
        <Image source={earnSats1} $height={134} resizeMode={RESIZE_CONTAIN} />
        <BottomDescription>
          Simple: play games and get cool apps! Check the <BoldDesc>Games</BoldDesc> and <BoldDesc>Quests</BoldDesc>{' '}
          tabs.
        </BottomDescription>
        <Button
          style={{
            marginTop: 24,
          }}
          testID={ONBOARDING_EARNING_SCREEN_BTN}
          accessibilityLabel={ONBOARDING_EARNING_SCREEN_BTN}
          text="Start Earning!"
          onPress={handleNext}
        />
      </Wrapper>
    </ScrollView>
  );
};
