/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { View, Text, Image, ActivityIndicator } from 'react-native';
import { FlatList, TouchableOpacity } from 'react-native-gesture-handler';
import styled, { useTheme } from 'styled-components';
import Animated, { FadeInDown } from 'react-native-reanimated';
import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';

// Components
import { Icon } from '../components/icon';
import { Button } from '../components/atoms/button';
import { NavBarContainer } from '../containers/nav-bar';
import { TopPadding } from '../components/atoms/top-padding';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Utils
import { goToUrl } from '../router/navigation-service';

// Constants
import { colors, spacing, typo } from '../theme';
import { ICONS } from '../constants/icons';
import { CONNECTED_APP_DETAILS_ROUTE } from '../constants/routes';
import { CONNECTED_APPS_SCREEN_WRAPPER_ID } from '../constants/tests';

// Selectors
import { selectConnectedApps } from '../selectors/connected-apps';

// Actions
import { fetchConnectedApps } from '../actions/connected-apps';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Types
import { ButtonTypes } from '../types/components/atoms/button';

// Hooks
import { useAppDispatch } from '../hooks/redux';

const PAGE_TITLE = 'Connected Apps';

const ItemWrapper = styled(TouchableOpacity)`
  flex-direction: row;
  align-items: center;
  margin-top: ${spacing.base * 2}px;
  padding: ${spacing.base}px ${spacing.base * 2}px;
`;

const GameImage = styled(Image)`
  border-radius: 200px;
  height: 48px;
  width: 48px;
`;

const InfoWrapper = styled(View)`
  flex: 1;
  flex-direction: column;
  justify-content: center;
  margin-left: ${spacing.base}px;
`;

const GameTitle = styled(Text)`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-family: ${typo.main.whyteBold};
`;

const EmptyWrapper = styled(View)`
  padding: ${spacing.regular}px;
  display: flex;
  align-items: center;
  gap: ${spacing.base * 4}px;
`;

const EmptyLabel = styled(Text)`
  color: ${({ theme }) => theme.colors.textPrimary};
  font-size: ${typo.size.middle}px;
  font-family: ${typo.main.whyteRegular};
  text-align: left;
`;

const LoadingWrapper = styled(View)`
  flex: 1;
  padding-top: ${spacing.base * 2}px;
  align-items: center;
`;

type Props = {
  navigation: any;
};

export const ConnectedAppsScreen = ({ navigation }: Props) => {
  const connectedApps = useSelector(selectConnectedApps);
  const dispatch = useAppDispatch();
  const theme = useTheme();
  useAndroidBackButton();

  useEffect(() => {
    dispatch(fetchConnectedApps());
  }, [navigation, fetchConnectedApps]);

  const handleGoBack = () => {
    const { goBack } = navigation;
    goBack();
  };

  const renderItem = ({ item, index }) => {
    return (
      <Animated.View entering={FadeInDown.delay(index * 200)}>
        <ItemWrapper
          onPress={() =>
            navigation.navigateDeprecated(CONNECTED_APP_DETAILS_ROUTE, {
              game: item,
            })
          }
        >
          {item.entityImage && (
            <GameImage
              source={{
                uri: item.entityImage,
              }}
              resizeMode={'cover'}
            />
          )}
          <InfoWrapper>
            <GameTitle theme={theme}>{item.entityName}</GameTitle>
          </InfoWrapper>
          <Icon name="chevron-right" color={theme.colors.textPrimary} size={22} />
        </ItemWrapper>
      </Animated.View>
    );
  };

  const EmptyList = () => (
    <EmptyWrapper>
      <EmptyLabel theme={theme}>
        {`No applications are currently connected to your ZBD account.\n\nOnce you have connected a game or application through 'Log in with ZBD', you’ll be able to manage them on this page.`}
      </EmptyLabel>
      <Button
        label="Learn More"
        type={ButtonTypes.MAGIC_BLUE_BUTTON}
        onPress={() => goToUrl('https://blog.zebedee.io/introducing-log-in-with-zbd/', 'ZBD.IO BLOG')}
      />
    </EmptyWrapper>
  );

  const renderConnectedApps = () => {
    return <FlatList ListEmptyComponent={EmptyList} data={connectedApps.apps} renderItem={renderItem} />;
  };

  return (
    <ScreenWrapperContainer testID={CONNECTED_APPS_SCREEN_WRAPPER_ID}>
      <NavBarContainer
        leftIconOnPress={handleGoBack}
        title={PAGE_TITLE}
        leftIconColor={theme?.colors.textPrimary}
        leftIconName={ICONS.ARROW_LEFT}
        navbarWrapperStyles={{
          borderBottomWidth: 0,
        }}
      />
      <TopPadding />
      {connectedApps.isFetching ? (
        <LoadingWrapper>
          <ActivityIndicator size={30} color={colors.magicBlue} />
        </LoadingWrapper>
      ) : (
        renderConnectedApps()
      )}
    </ScreenWrapperContainer>
  );
};
