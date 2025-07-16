import React from 'react';
import { Platform, ScrollView, SafeAreaView } from 'react-native';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';
import Constants from 'expo-constants';

// Services
import { navigate } from '../../router/navigation-service';

// Components
import { BulletPoint } from '../../components/common/bullet-point';
import { Button } from '../../components/atoms/button';
import { Icon } from '../../components/icon';
import { NavBarContainer } from '../../containers/nav-bar';
import { TopPadding } from '../../components/atoms/top-padding';

// Constants
import { AUTH_HOME_ROUTE } from '../../constants/routes';
import { ICONS, REMIX } from '../../constants/icons';
import { PLATFORM_ANDROID, PLATFORM_IOS } from '../../constants/platform';
import { AUTH_PASSWORD_RESET_SUCCESS } from '../../constants/tests';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { colors, typo } from '../../theme';

// Selectors
import { selectTheme } from '../../selectors/theme';

const Wrapper = styled(SafeAreaView)`
  flex: 1;
  background-color: ${colors.offWhite3};
`;

const InnerWrapper = styled.View`
  position: relative;
  justify-content: space-between;
  padding: 0px 30px;
  padding-top: ${40 + (Platform.OS === PLATFORM_IOS ? Constants.statusBarHeight : 0)}px;
`;

const TitleText = styled.Text`
  text-align: center;
  color: ${colors.offBlack2};
  font-size: 32px;
  letter-spacing: 1px;
  font-family: ${typo.main.whyteBold};
  line-height: 35px;
  margin-bottom: 24px;
`;

const SubTitle = styled.Text`
  text-align: center;
  color: ${colors.offBlack2};
  font-size: 18px;
  text-transform: uppercase;
  font-family: ${typo.main.whyteSuper};
  line-height: 35px;
`;

const Description = styled.Text`
  color: ${colors.darkGray3};
  font-size: 14px;
  line-height: 20px;
`;

const ProviderDesciption = styled.Text`
  color: ${colors.darkGray3};
  font-size: 14px;
  line-height: 20px;
  margin-top: 10px;
`;

const FinePrint = styled.Text`
  color: ${colors.darkGray2};
  font-size: 10px;
  padding-top: 20px;
`;

const IconContainer = styled.View`
  width: 16px;
  height: 16px;
  background-color: ${colors.green2};
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0px 5px;
`;

const SuccessBox = styled.View`
  background-color: ${colors.lightGray2};
  border-radius: 8px;
  width: 100%;
  padding: 23px;
  margin-bottom: 25px;
`;

const SuccessFlex = styled.View`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: row;
  margin-bottom: 12px;
  margin-top: 5px;
`;

const InfoBox = styled.View`
  background-color: ${colors.lightGray2};
  border-radius: 8px;
  width: 100%;
  padding: 23px;
  margin-bottom: 30px;
`;

const Grid = styled.View`
  margin: 20px 0px 10px;
`;

const Row = styled.View`
  display: flex;
  flex-direction: row;
  padding-bottom: 5px;
`;

const BulletContainer = styled.View`
  width: 50%;
  justify-content: flex-start;
  display: flex;
  padding-left: 10px;
`;

export const ResetSuccessScreen = ({ navigation }: { navigation: Record<string, any> }) => {
  const theme = useSelector(selectTheme);

  const handleReturnHome = () => {
    navigate(AUTH_HOME_ROUTE);
  };

  return (
    <Wrapper $theme={theme} testID={AUTH_PASSWORD_RESET_SUCCESS}>
      {Platform.OS === PLATFORM_ANDROID && <TopPadding />}
      <NavBarContainer
        title="Back"
        isTransparentBackground
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={navigation.goBack}
      />

      <InnerWrapper>
        <ScrollView showsVerticalScrollIndicator={true} persistentScrollbar={true}>
          <>
            <TitleText>Please Review</TitleText>

            <SuccessBox>
              <SubTitle>Signed Up With Email</SubTitle>
              <SuccessFlex>
                <IconContainer>
                  <Icon size={12} type={REMIX} name={ICONS.RMX_CHECK} color={colors?.offWhite3} />
                </IconContainer>
                <SubTitle>Success!</SubTitle>
              </SuccessFlex>
              <Description>If an account with this email exists, we will send you further instructions.</Description>
            </SuccessBox>

            <InfoBox>
              <SubTitle>SIGNED UP WITH PROVIDER</SubTitle>
              <ProviderDesciption>By the way, we can’t reset your password if you signed up with:</ProviderDesciption>

              <Grid>
                <Row>
                  <BulletContainer>
                    <BulletPoint text="Google" />
                  </BulletContainer>
                  <BulletPoint text="Discord" />
                </Row>
                <Row>
                  <BulletContainer>
                    <BulletPoint text="Apple*" />
                  </BulletContainer>
                  <BulletPoint text="Bitstamp" />
                </Row>
              </Grid>

              <Description>
                If you used one of these services to sign up, you will have to reset your password on their platform.
              </Description>
            </InfoBox>

            <Button type={PRIMARY_BUTTON} onPress={handleReturnHome} label="Return Home"></Button>
          </>
        </ScrollView>
        <FinePrint>
          *If you signed up using Apple, we cannot check if your email exists in our database, because Apple masks email
          addresses of users.
        </FinePrint>
      </InnerWrapper>
    </Wrapper>
  );
};
