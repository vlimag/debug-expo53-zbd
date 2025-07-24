import React, { memo, useCallback } from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import styled, { useTheme } from 'styled-components/native';

// Selectors
import { selectPayRequestAction } from '../selectors/appSetting';
import { selectWalletStateConfig } from '../selectors/wallet';

// Constants
import { RESTRICTED_FEATURES } from '../constants/compliance';
import { newIconRoutes, tabIcons } from '../constants/navigation';
import { PLATFORM_IOS } from '../constants/platform';
import { BOTTOM_TAB_NAVIGATION_ID } from '../constants/tests';
import { typo } from '../theme';

// Components
import { PrimaryLabel } from '../components/atoms/styled-atoms/styled';
import { NavigationNewIcon } from '../components/navigation/newIcon';
import { BuySellBtcButtons } from './buy-sell-btc-buttons';

// Hooks
import { useSpendLock } from '../hooks/use-spend-lock';
import { useScreen } from '../hooks/useScreen';

const SafeTabBarView = styled.SafeAreaView<{ $bitcoinMenu: boolean; $screenWidth: number }>`
  left: 0;
  width: ${({ $screenWidth }) => $screenWidth}px;
  position: absolute;
  bottom: -${({ $bottom }) => $bottom || 0}px;
  height: ${({ $bottom, $bitcoinMenu }) =>
    (PLATFORM_IOS === Platform.OS ? $bottom + 45 : $bottom + 63) + ($bitcoinMenu ? 55 : 0)}px;
`;

const TabBar = styled.View<{ $bitcoinMenu: boolean }>`
  height: ${({ $bottom, $bitcoinMenu }) => $bottom + 63 + ($bitcoinMenu ? 55 : 0)}px;
  padding-bottom: ${({ $bottom }) => $bottom || 0}px;
  margin-bottom: ${({ $bottom }) => $bottom ? -$bottom - 12 : 0}px;
  border-top-color: ${({ $theme }) => $theme.colors.navbarBorderBottom};
  display: flex;
  border-top-width: 1px;
  border-color: ${({ $theme, $payRequestAction }) =>
    $payRequestAction || !$theme?.colors?.tabBorder ? 'transparent' : $theme?.colors?.tabBorder};
  align-items: center;
  flex-direction: row;
  justify-content: space-between;
  background-color: ${({ $theme }) => $theme?.colors?.background};
`;

const TabBarInnerWrapper = styled.View`
  flex: 1;
  height: 100%;
  display: flex;
  margin: 0 14px;
  justify-content: flex-end;
`;

const RoutesContainer = styled.View`
  align-items: center;
  flex-direction: row;
`;

const ItemContainer = styled.TouchableOpacity`
  flex: 1;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  position: relative;
`;

const ItemImage = styled.Image`
  height: 21px;
`;

const ItemName = styled(PrimaryLabel)<{ $color: string }>`
  font-size: 9px;
  color: ${({ $color }) => $color};
  line-height: ${typo.size.tiny}px;
  padding-top: 5px;
`;

type TabBarProps = {
  state: Record<string, any>;
  descriptors: Record<string, any>;
  navigation: Record<string, any>;
};

export const CustomTabBar = memo(
  (props: TabBarProps) => {
    const { screenWidth } = useScreen();
    const { state, descriptors, navigation } = props;
    const payRequestAction = useSelector(selectPayRequestAction);
    const insets = useSafeAreaInsets();
    const theme = useTheme();
    const { spendLock, spendLockPending, spendLockShouldKyc } = useSpendLock();
    const complianceConfig = useSelector(selectWalletStateConfig);
    const currentRoute = state.routes[state.index]?.name;

    const onPress = useCallback((route, isFocused): void => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        // The `merge: true` option makes sure that the params inside the tab screen are preserved
        navigation.navigate(route.name, {
          merge: true,
        });
      }
    }, []);

    const onLongPress = useCallback((key): void => {
      navigation.emit({
        type: 'tabLongPress',
        target: key,
      });
    }, []);

    const setLabel = useCallback((options, route): string => {
      if (options.tabBarLabel !== undefined) return options.tabBarLabel;
      if (options.title !== undefined) return options.title;
      return route.name;
    }, []);

    const handleInsetBottom = useCallback(() => {
      if (Platform.OS === PLATFORM_IOS && insets.bottom < 14) {
        return 14;
      }
      return insets.bottom;
    }, [insets.bottom]);

    const showBitcoinMenu =
      complianceConfig[RESTRICTED_FEATURES.SEND_RECEIVE] &&
      !spendLockShouldKyc &&
      !spendLock &&
      !spendLockPending &&
      props.state.index === 4;

    return (
      <SafeTabBarView
        $bitcoinMenu={showBitcoinMenu}
        $screenWidth={screenWidth}
        bottom={insets.bottom}
        testID={BOTTOM_TAB_NAVIGATION_ID}
      >
        <TabBar
          $bitcoinMenu={showBitcoinMenu}
          $theme={theme}
          $bottom={handleInsetBottom()}
          $payRequestAction={payRequestAction}
        >
          <TabBarInnerWrapper $theme={theme}>
            {showBitcoinMenu && <BuySellBtcButtons />}

            <RoutesContainer>
              {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const label = setLabel(options, route);
                const isFocused = state.index === index;
                return (
                  <ItemContainer
                    testID={`tab-item-${index + 1}`}
                    accessibilityLabel={`tab-item-${index + 1}`}
                    key={index}
                    onPress={() => onPress(route, isFocused)}
                    onLongPress={() => onLongPress(route.setKeyboardKind)}
                  >
                    <NavigationNewIcon
                      color={newIconRoutes[route.name]}
                      route={route.name}
                      currentRoute={currentRoute}
                    />
                    <ItemImage
                      resizeMode="contain"
                      source={tabIcons[label]?.[theme.type][isFocused ? 'active' : 'inactive']}
                    />
                    {!!tabIcons[label]?.label && (
                      <ItemName
                        $color={isFocused ? theme.colors.bottomNavbarTextActive : theme.colors.bottomNavbarText}
                      >
                        {tabIcons[label].label}
                      </ItemName>
                    )}
                  </ItemContainer>
                );
              })}
            </RoutesContainer>
          </TabBarInnerWrapper>
        </TabBar>
      </SafeTabBarView>
    );
  },
  (prevProps, nextProps) => prevProps.state.index === nextProps.state.index
);
