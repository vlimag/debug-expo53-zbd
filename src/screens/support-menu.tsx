import React from 'react';
import styled from 'styled-components/native';
import Intercom, { Space } from '@intercom/intercom-react-native';
import FastImage from '@d11/react-native-fast-image';
import { useTheme } from 'styled-components';

// Components
import { ScrollView, ViewStyle } from 'react-native';
import { TopPadding } from '../components/atoms/top-padding';
import { ListItem } from '../components/list-item';
import { NavBarContainer } from '../containers/nav-bar';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Utils
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { goBack, navigate } from '../router/navigation-service';

// Constants
import { ICONS } from '../constants/icons';
import { supportSettingsRoutes } from '../constants/settings';
import { colors, spacing, typo } from '../theme';
import { SUPPORT_MENU_ID } from '../constants/tests';

// Assets
import chat from '../assets/images/support/chat.png';
import help from '../assets/images/support/help.png';

// Hooks
import { useIntercomBubble } from '../hooks/useIntercomBubble';

const Actions = styled.View`
  margin: 30px;
  padding: 5%;
  background-color: ${({ $theme }) => $theme?.colors?.background8};
  border-radius: 8px;
  border: 1px solid ${colors?.black};
`;

const FlexContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: space-around;
`;

const Panel = styled.TouchableOpacity`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 45%;
`;

const Header = styled.Text`
  font-size: 24px;
  color: ${({ $theme }) => $theme?.colors?.textPrimary};
  font-family: ${typo.main.whyteBold};
  letter-spacing: 1px;
  text-align: center;
  margin-bottom: 20px;
`;

const ActionHeader = styled.Text`
  color: ${({ $theme }) => $theme?.colors?.textPrimary};
  font-family: ${typo.main.whyteBold};
  text-align: center;
  font-size: 16px;
  margin: 15px 0px 5px;
`;

const ActionDesc = styled.Text`
  color: ${({ $theme }) => $theme?.colors?.textPrimary};
  text-align: center;
`;

const scrollViewStyles: ViewStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  paddingTop: spacing.base,
};

export const SupportMenuScreen = () => {
  useAndroidBackButton();
  const theme = useTheme();
  useIntercomBubble(true);
  const handleChatPress = () => Intercom.presentSpace(Space.home);
  const handleHelpPress = () => Intercom.presentSpace(Space.helpCenter);

  const renderNavBar: (...args: Array<any>) => any = () => (
    <NavBarContainer
      title="Support"
      leftIconName={ICONS.ARROW_LEFT}
      leftIconOnPress={goBack}
      leftIconColor={theme.colors.textPrimary}
      navbarWrapperStyles={{
        borderBottomWidth: 0,
      }}
    />
  );

  const handleClickMenuItem = (item) => {
    item.onPress
      ? item.onPress()
      : navigate(item.route, {
          screen: item.screen ? item.screen : undefined,
          ...item.routeParams,
        });
  };

  return (
    <ScreenWrapperContainer testID={SUPPORT_MENU_ID}>
      {renderNavBar()}
      <TopPadding />
      <Actions $theme={theme}>
        <Header $theme={theme}>Need Some Help?</Header>
        <FlexContainer>
          <Panel testID="chat-panel" onPress={handleChatPress}>
            <FastImage
              source={chat}
              style={{
                height: 66,
                width: 70,
                right: -15,
              }}
            />
            <ActionHeader $theme={theme}>Chat &#x2192;</ActionHeader>
            <ActionDesc $theme={theme}>Connect directly with support</ActionDesc>
          </Panel>
          <Panel testID="help-center-panel" onPress={handleHelpPress}>
            <FastImage
              source={help}
              style={{
                height: 66,
                width: 80,
              }}
            />
            <ActionHeader $theme={theme}>Help Center &#x2192;</ActionHeader>
            <ActionDesc $theme={theme}>Find answers to common questions</ActionDesc>
          </Panel>
        </FlexContainer>
      </Actions>
      {/* Slice first item whilst the Feature Flag is in place - can remove the splice when Intercom is no longer in a feature flag */}
      <ScrollView
        style={{
          backgroundColor: theme.colors.background,
        }}
        contentContainerStyle={{ ...scrollViewStyles, backgroundColor: theme.colors.background }}
      >
        {supportSettingsRoutes.slice(1).map((item, index) => (
          <ListItem
            bold
            key={item.label}
            isLastItem={index === supportSettingsRoutes.length - 1}
            onPress={() => handleClickMenuItem(item)}
            {...item}
          />
        ))}
      </ScrollView>
    </ScreenWrapperContainer>
  );
};
