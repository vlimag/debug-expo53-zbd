/**
 * Copyright (c) ZBD, Inc. and its affiliates.
 *
 * ZBD Wallet can not be copied and/or distributed without the express
 * permission of ZBD, Inc. and its affiliates.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useSelector } from 'react-redux';
import { ScrollView } from 'react-native-gesture-handler';
import styled from 'styled-components/native';

// Selectors
import { selectConnectedApps } from '../selectors/connected-apps';
import { selectTheme } from '../selectors/theme';

// Components
import { Button } from '../components/atoms/button';
import { TopPadding } from '../components/atoms/top-padding';
import { Permissions } from '../components/connected-apps/permissions';
import { NavBarContainer } from '../containers/nav-bar';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Actions
import { disconnectApp, fetchConnectedAppDetails, fetchConnectedApps } from '../actions/connected-apps';

// Constants
import { spacing, vars } from '../theme';
import { PRIMARY_BUTTON } from '../constants/buttons';
import { ICONS } from '../constants/icons';
import { USER_PERM, WALLET_PERM, WALLET_SPEND_PERM } from '../constants/oauth2';
import { CONNECTED_APPS_DETAILS_SCREEN_WRAPPER_ID } from '../constants/tests';

// Hooks
import { useAppDispatch } from '../hooks/redux';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Types
import { LinkedGameProps } from '../types/account-linking';

const ScrollViewWrapper = styled(ScrollView)`
  padding: ${spacing.base * 2}px ${spacing.base * 3}px;
`;

const ButtonWrapper = styled(View)`
  padding: ${spacing.base * 2}px;
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.neutralBorder};
`;

type Props = {
  route: Record<string, any>;
  navigation: any;
};

export const ConnectedAppDetailsScreen = ({ route, navigation }: Props) => {
  const [game, setGame] = useState<LinkedGameProps>({});
  const dispatch = useAppDispatch();
  const connectedApps = useSelector(selectConnectedApps);
  const theme = useSelector(selectTheme);
  useAndroidBackButton();

  const {
    params: { game: gameParam },
  } = route;

  const scrollViewWrapperStyle = useMemo(
    () => ({
      backgroundColor: theme.colors.background2,
      borderRadius: vars.borderRadius,
      padding: spacing.base * 3,
    }),
    [gameParam, theme]
  );

  useEffect(() => {
    if (!gameParam?.rewardsAppId) {
      dispatch(fetchConnectedAppDetails(gameParam.id));
    }
    setGame(gameParam || {});
  }, [fetchConnectedAppDetails, navigation]);

  const handleGoBack = () => {
    const { goBack } = navigation;
    goBack();
  };

  const renderNavBar: (...args: Array<any>) => any = () => (
    <NavBarContainer leftIconOnPress={handleGoBack} title={'Connected App'} leftIconName={ICONS.ARROW_LEFT} />
  );

  const handleDisconnect = async () => {
    const response = await dispatch(disconnectApp(game));

    if (response.success) {
      navigation.goBack();
      setTimeout(() => dispatch(fetchConnectedApps()), 400);
    }
  };

  const handleScope = () => {
    const scopes = [];
    connectedApps?.appDetails?.scope?.some((perm) => perm.includes(USER_PERM)) && scopes.push(USER_PERM);
    connectedApps?.appDetails?.scope?.some((perm) => perm.includes(WALLET_SPEND_PERM)) &&
      scopes.push(WALLET_SPEND_PERM);
    connectedApps?.appDetails?.scope?.some((perm) => perm.includes(WALLET_PERM)) && scopes.push(WALLET_PERM);
    return scopes;
  };

  return (
    <ScreenWrapperContainer theme={theme} testID={CONNECTED_APPS_DETAILS_SCREEN_WRAPPER_ID}>
      {renderNavBar()}
      {(connectedApps.isFetching || !connectedApps.appDetails?.entityName) && !gameParam.rewardsAppId ? (
        <ScrollViewWrapper>
          <TopPadding />
          <ActivityIndicator />
        </ScrollViewWrapper>
      ) : (
        <View style={{ justifyContent: 'space-between', flex: 1 }}>
          <TopPadding />
          <ScrollViewWrapper contentContainerStyle={scrollViewWrapperStyle}>
            <Permissions theme={theme} game={game} availableScopes={handleScope()} />
          </ScrollViewWrapper>
          <ButtonWrapper theme={theme}>
            <Button
              label="Disconnect"
              isLoading={connectedApps.isDisconnecting}
              isDisabled={connectedApps.isDisconnecting}
              onPress={handleDisconnect}
              type={PRIMARY_BUTTON}
            />
          </ButtonWrapper>
        </View>
      )}
    </ScreenWrapperContainer>
  );
};
