import React from 'react';
import { Image, Platform, ScrollView, SafeAreaView } from 'react-native';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';
import Constants from 'expo-constants';

// Assets
import bg from '../assets/images/auth/bg.png';

// Services
import { navigate, pop } from '../router/navigation-service';

// Components
import { Button } from '../components/atoms/button';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';

// Constants
import { HOME_ROUTE } from '../constants/routes';
import { ICONS } from '../constants/icons';
import { PLATFORM_ANDROID, PLATFORM_IOS } from '../constants/platform';
import { BITNOB_DENIED_SCREEN_WRAPPER_ID } from '../constants/tests';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { RESIZE_COVER } from '../constants/image';
import { colors, spacing, typo } from '../theme';

// Selectors
import { selectTheme } from '../selectors/theme';

const Wrapper = styled(SafeAreaView)`
  flex: 1;
  background-color: ${({ $theme }) => $theme?.colors.background};
`;

const InnerWrapper = styled.View`
  position: relative;
  justify-content: space-between;
  padding: 0px 30px;
  padding-top: ${40 + (Platform.OS === PLATFORM_IOS ? Constants.statusBarHeight : 0)}px;
`;

const ImageWrapper = styled.View`
  position: absolute;
`;

const TitleText = styled.Text`
  text-align: center;
  color: ${({ theme }) => theme.colors.textPrimary};
  font-weight: 900;
  font-size: 32px;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-family: ${typo.main.whyteSuper};
  line-height: 35px;
  margin-bottom: 24px;
`;

const SubTitle = styled.Text`
  text-align: center;
  color: ${({ theme }) => theme.colors.textPrimary};
  font-weight: 900;
  font-size: 18px;
  text-transform: uppercase;
  font-family: ${typo.main.whyteSuper};
  line-height: 35px;
`;

const Description = styled.Text`
  color: ${({ theme }) => theme.colors.neutralText};
  text-align: center;
  font-size: 14px;
  line-height: 20px;
`;

const IconContainer = styled.View`
  width: 32px;
  height: 32px;
  background-color: ${colors.magicBlue};
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 5px ${spacing.base * 2}px;
`;

const IconLabel = styled.Text`
  color: ${colors.white};
  font-size: ${typo.size.medium3}px;
`;

const SuccessBox = styled.View`
  background-color: ${colors.offBlack4};
  align-items: center;
  border-radius: 8px;
  width: 100%;
  padding: 23px;
  margin-bottom: 25px;
`;

const InfoBox = styled.View`
  background-color: ${colors.offBlack4};
  border-radius: 8px;
  width: 100%;
  padding: 23px;
  margin-bottom: 30px;
`;

export const BitnobDenied = () => {
  const theme = useSelector(selectTheme);

  const handleReturnHome = () => {
    navigate(HOME_ROUTE);
  };

  return (
    <Wrapper $theme={theme} testID={BITNOB_DENIED_SCREEN_WRAPPER_ID}>
      {Platform.OS === PLATFORM_ANDROID && <TopPadding />}
      <ImageWrapper>
        <Image source={bg} resizeMode={RESIZE_COVER} />
      </ImageWrapper>
      <NavBarContainer
        title="Back"
        isTransparentBackground
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={() => pop(2)}
        customIOSBackAction={() => pop(2)}
      />
      <InnerWrapper>
        <ScrollView showsVerticalScrollIndicator={true} persistentScrollbar={true}>
          <>
            <TitleText>Please Review</TitleText>
            <SuccessBox>
              <IconContainer>
                <IconLabel>!</IconLabel>
              </IconContainer>
              <SubTitle>Unable to link account</SubTitle>
              <Description>You must verify your ID with Bitnob before we can link your account.</Description>
            </SuccessBox>

            <InfoBox>
              <SubTitle>DID YOU KNOW</SubTitle>
              <Description>
                You can still send Bitcoin from ZBD to Bitnob without verifying. Simply choose “PAY” in the ZBD app and
                enter your Bitnob Lightning Address (user@bitnob.com).
              </Description>
            </InfoBox>

            <Button type={PRIMARY_BUTTON} onPress={handleReturnHome} label="Return Home"></Button>
          </>
        </ScrollView>
      </InnerWrapper>
    </Wrapper>
  );
};
