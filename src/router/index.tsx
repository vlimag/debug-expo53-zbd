import React, { Dispatch, memo } from 'react';
import { useSelector } from 'react-redux';
import { hideAsync } from 'expo-splash-screen';
import { NavigationContainer, DefaultTheme, DarkTheme, NavigationContainerRef } from '@react-navigation/native';

// Utils / Navigators
import { setTopLevelNavigator } from './navigation-service';
import { RootNavigator } from './root-navigator';
import { selectTheme } from '../selectors/theme';

// Constants
import { DARK_THEME } from '../constants/themes';

const Navigation = memo(
  ({
    setHideAnimation,
    setInstrumentation,
  }: {
    setHideAnimation: Dispatch<boolean>;
    setInstrumentation: (navigation: object) => void;
  }) => {
    const theme = useSelector(selectTheme);
    const navigation = React.useRef<NavigationContainerRef<any>>();
    return (
      <NavigationContainer
        navigationInChildEnabled
        onReady={() => {
          hideAsync();
          setTimeout(() => setHideAnimation(true), 2200);
          setInstrumentation(navigation);
        }}
        ref={(nav) => {
          navigation.current = nav;
          setTopLevelNavigator(nav);
        }}
        theme={theme?.type === DARK_THEME ? DarkTheme : DefaultTheme}
      >
        <RootNavigator />
      </NavigationContainer>
    );
  }
);

export default Navigation;
