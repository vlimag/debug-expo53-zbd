/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import FastImage from '@d11/react-native-fast-image';
import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useSelector } from 'react-redux';
import styled, { useTheme } from 'styled-components/native';

// Components
import { Button } from '../components/atoms/button';
import { BoldLabel, PrimaryLabel } from '../components/atoms/styled-atoms/styled';
import { TopPadding } from '../components/atoms/top-padding';
import IdVerificationButton from '../components/id-verification-button';
import { NavBarContainer } from '../containers/nav-bar';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Constants
import { PRIMARY_BUTTON, TRANSPARENT_BUTTON } from '../constants/buttons';
import { ICONS } from '../constants/icons';
import { PASS_KYC_SCREEN } from '../constants/id-verification';
import { RESIZE_CONTAIN } from '../constants/image';
import { HOME_ROUTE } from '../constants/routes';
import { goBack, navigate } from '../router/navigation-service';
import { spacing, typo } from '../theme';

// Utils
import { toastInfo, toastSuccess } from '../utils/toast';

// Actions
import { fetchIdVerificationStatus } from '../actions/id-verification';
import { fetchUser } from '../actions/user';

// Hooks
import { useAppDispatch } from '../hooks/redux';

// Selectors
import { selectIdVerified, selectUserFullname } from '../selectors/account';

// Assets
import btcSparkleWarning from '../assets/images/btc-sparkle-warning.png';
import btcSparkle from '../assets/images/btc-sparkle.png';

const Wrapper = styled.ScrollView`
  background-color: ${({ theme }) => theme.colors.background};
`;

const ImageContainer = styled.View`
  width: 129px;
  height: 120px;
  align-items: center;
  justify-content: center;
  margin: ${spacing.base * 2}px auto ${spacing.base * 2}px;
  position: relative;
`;

const CarouselImage = styled(FastImage)`
  width: 129px;
  height: 120px;
`;

const ContentContainer = styled.View`
  flex: 1;
  padding: 0 ${spacing.base * 3}px;
  justify-content: space-between;
`;

const TextContainer = styled.View`
  flex: 1;
  justify-content: flex-start;
`;

const Title = styled(PrimaryLabel)`
  font-size: ${typo.size.large1}px;
  font-weight: bold;
  text-align: center;
  margin-bottom: ${spacing.base * 2}px;
`;

const ContentSection = styled.View`
  margin-bottom: ${spacing.base * 2}px;
`;

const SectionTitle = styled(BoldLabel)`
  font-weight: bold;
  text-align: center;
  font-size: ${typo.size.middle}px;
  margin-bottom: ${spacing.base}px;
`;

const SectionDescription = styled(PrimaryLabel)`
  text-align: center;
  line-height: 22px;
  font-size: ${typo.size.middle}px;
`;

const BottomContainer = styled.View`
  padding: 0 ${spacing.base * 3}px ${spacing.base * 2}px;
  width: 100%;
  gap: ${spacing.base * 2}px;
`;

interface ContentSectionType {
  title?: string;
  description: string;
}

interface CarouselScreen {
  id: number;
  image: any;
  title: string;
  content: ContentSectionType[];
}

const carouselScreens: CarouselScreen[] = [
  {
    id: 1,
    image: btcSparkle,
    title: "We're Officially\nEU-Approved!",
    content: [
      {
        description: "We've expanded our business to better serve our EU customers.",
      },
      {
        title: "What's changing?",
        description:
          'Your cashout options will be changing to the following EU-friendly options: Coinbase, Kraken, Bitfinex and gift cards through Bitrefill.',
      },
      {
        title: "What's coming?",
        description:
          'Soon, all our EU users will be able to link their bank accounts and buy and sell Bitcoin directly in the ZBD app!',
      },
    ],
  },
  {
    id: 2,
    image: btcSparkleWarning,
    title: 'Verify your account to get all features',
    content: [
      {
        description:
          'Verify your account to take advantage of all available ZBD features, and get access to buy and sell Bitcoin when it launches!',
      },
    ],
  },
];

enum CarouselScreenId {
  Welcome = 0,
  Verify = 1,
  Final = 2,
}

export const EuWelcomeCarouselScreen = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const userFullName = useSelector(selectUserFullname);
  const isIdVerified = useSelector(selectIdVerified);

  const [currentScreen, setCurrentScreen] = useState(CarouselScreenId.Welcome);

  const handleNext = useCallback(() => {
    if (isIdVerified) {
      return navigate(HOME_ROUTE);
    }
    if (currentScreen < carouselScreens.length - 1) {
      setCurrentScreen(currentScreen + 1);
    } else {
      navigate(HOME_ROUTE);
    }
  }, [currentScreen, isIdVerified]);

  const handleSkip = useCallback(() => {
    navigate(HOME_ROUTE);
  }, []);

  const handleGoBack = useCallback(() => {
    if (currentScreen > 0) {
      setCurrentScreen(currentScreen - 1);
    } else {
      goBack();
    }
  }, [currentScreen]);

  const handleIdVerificationFinish = async () => {
    await dispatch(fetchUser());
    await dispatch(fetchIdVerificationStatus());
    navigate(HOME_ROUTE);

    toastSuccess(
      'Your verification is now in progress. We will notify you shortly in the app and over email. You may still use the app while verification is processing.',
    );
  };

  const renderScreen = (screen: CarouselScreen) => (
    <React.Fragment key={screen.id}>
      <ImageContainer>
        <CarouselImage source={screen.image} resizeMode={RESIZE_CONTAIN} />
      </ImageContainer>
      <ContentContainer>
        <TextContainer>
          <Title>{screen.title}</Title>
          {screen.content.map((section, index) => (
            <ContentSection key={index}>
              {section.title && <SectionTitle>{section.title}</SectionTitle>}
              <SectionDescription>{section.description}</SectionDescription>
            </ContentSection>
          ))}
        </TextContainer>
      </ContentContainer>
    </React.Fragment>
  );

  const currentScreenData = carouselScreens[currentScreen];
  const currentStep = currentScreen;

  return (
    <ScreenWrapperContainer bgColor={theme.colors.background}>
      <NavBarContainer
        leftIconOnPress={handleGoBack}
        title='Back'
        leftIconName={ICONS.ARROW_LEFT}
      />
      <TopPadding />
      <Wrapper
        contentContainerStyle={{ paddingBottom: 20, flex: 1, paddingHorizontal: spacing.base }}
      >
        {renderScreen(currentScreenData)}
      </Wrapper>
      <BottomContainer>
        {currentScreen === CarouselScreenId.Verify ? (
          <IdVerificationButton
            verifyMeLocation={PASS_KYC_SCREEN}
            onFinish={handleIdVerificationFinish}
            onCancel={() => toastInfo('You have cancelled the ID verification process.')}
            label='Verify Now!'
            isDisabled={false}
            fullName={userFullName}
          />
        ) : (
          <Button
            type={PRIMARY_BUTTON}
            label={currentStep === CarouselScreenId.Welcome && !isIdVerified ? 'Next' : 'Close'}
            onPress={handleNext}
          />
        )}
        {currentScreen === CarouselScreenId.Verify ? (
          <Button
            style={{ marginTop: -14 }}
            type={TRANSPARENT_BUTTON}
            label='Verify later'
            onPress={handleSkip}
            labelStyles={{ color: theme.colors.textPrimary }}
          />
        ) : (
          <View style={{ height: 50 }} />
        )}
      </BottomContainer>
    </ScreenWrapperContainer>
  );
};
