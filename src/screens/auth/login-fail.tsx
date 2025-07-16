import React from 'react';
import { Platform, SafeAreaView } from 'react-native';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';
import Constants from 'expo-constants';

// Services
import { navigate } from '../../router/navigation-service';

// Components
import { BulletPoint } from '../../components/common/bullet-point';
import { Button } from '../../components/atoms/button';
import { NavBarContainer } from '../../containers/nav-bar';
import { TopPadding } from '../../components/atoms/top-padding';

// Constants
import { AUTH_HOME_ROUTE, SUPPORT_MENU } from '../../constants/routes';
import { ICONS } from '../../constants/icons';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { colors, typo } from '../../theme';
import { PLATFORM_ANDROID, PLATFORM_IOS } from '../../constants/platform';

// Selectors
import { selectTheme } from '../../selectors/theme';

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

const TitleText = styled.Text`
  text-align: center;
  color: ${colors.offBlack2};
  font-size: 32px;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-family: ${typo.main.whyteSuper};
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
  margin-top: 10px;
`;

const Main = styled.View``;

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

const Link = styled.Text`
  text-decoration-line: underline;
  color: ${colors.magicBlue};
`;

export const LoginFailScreen = ({ navigation }: { navigation: Record<string, any> }) => {
  const theme = useSelector(selectTheme);

  const handleReturnHome = () => {
    navigate(AUTH_HOME_ROUTE);
  };

  return (
    <Wrapper $theme={theme}>
      {Platform.OS === PLATFORM_ANDROID && <TopPadding />}
      <NavBarContainer
        title="Back"
        isTransparentBackground
        leftIconName={ICONS.ARROW_LEFT}
        leftIconOnPress={navigation.goBack}
      />

      <InnerWrapper>
        <Main>
          <TitleText>Please Review</TitleText>

          <InfoBox>
            <SubTitle>UNABLE TO LOGIN</SubTitle>
            <ProviderDesciption>If you created your account already, please try another service:</ProviderDesciption>

            <Grid>
              <Row>
                <BulletContainer>
                  <BulletPoint text="Email" />
                </BulletContainer>
                <BulletPoint text="Discord" />
              </Row>
              <Row>
                <BulletContainer>
                  <BulletPoint text="Discord" />
                </BulletContainer>
                <BulletPoint text="Apple" />
              </Row>
              <Row>
                <BulletContainer>
                  <BulletPoint text="Bitstamp" />
                </BulletContainer>
              </Row>
            </Grid>

            <Description>
              If you do not remember the service you used to sign up, please reach out to{' '}
              <Link onPress={() => navigate(SUPPORT_MENU)}>customer support</Link>.
            </Description>
          </InfoBox>

          <Button type={PRIMARY_BUTTON} onPress={handleReturnHome} label="Return Home"></Button>
        </Main>
      </InnerWrapper>
    </Wrapper>
  );
};
