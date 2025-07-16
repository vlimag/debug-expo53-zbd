import React from 'react';
import { Platform, ScrollView, SafeAreaView } from 'react-native';
import { useSelector } from 'react-redux';
import styled from 'styled-components/native';
import Constants from 'expo-constants';

// Services
import { goToUrl, navigate, pop } from '../../router/navigation-service';

// Components
import { Button } from '../../components/atoms/button';
import { NavBarContainer } from '../../containers/nav-bar';
import { TopPadding } from '../../components/atoms/top-padding';

// Constants
import { LOGIN_ROUTE } from '../../constants/routes';
import { ICONS } from '../../constants/icons';
import { PLATFORM_ANDROID, PLATFORM_IOS } from '../../constants/platform';
import { AUTH_PASSWORD_RESET_SUCCESS } from '../../constants/tests';
import { PRIMARY_BUTTON } from '../../constants/buttons';
import { colors, spacing, typo } from '../../theme';

// Selectors
import { selectTheme } from '../../selectors/theme';
import { SUPPORT_URL } from '../../constants/settings';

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
  font-size: ${typo.size.large}px;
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
  margin-top: ${spacing.base}px;
`;

const SuccessBox = styled.View`
  background-color: ${colors.lightGray2};
  border-radius: 8px;
  width: 100%;
  padding: 23px;
  margin-bottom: 25px;
`;

const Link = styled.Text`
  color: ${colors.magicBlue};
  text-decoration: underline;
`;

export const OauthIssueScreen = ({ navigation }: { navigation: Record<string, any> }) => {
  const theme = useSelector(selectTheme);

  const handleReturnHome = () => {
    pop(1);
    navigate(LOGIN_ROUTE);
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
            <TitleText>UNABLE TO SIGN IN</TitleText>

            <SuccessBox>
              <SubTitle>Try signing in with email</SubTitle>
              <Description>
                Having problems with Google? Please try signing in directly with your email and password.
              </Description>
              <Description>
                If you are still unable to sign in, please reach out to{' '}
                <Link onPress={() => goToUrl(SUPPORT_URL)}>customer support.</Link>
              </Description>
            </SuccessBox>

            <Button type={PRIMARY_BUTTON} onPress={handleReturnHome} label="Sign in with email"></Button>
          </>
        </ScrollView>
      </InnerWrapper>
    </Wrapper>
  );
};
