/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import WebView from 'react-native-webview';
import styled from 'styled-components/native';
import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import Constants from 'expo-constants';

// Components
import { Icon } from '../components/icon';
import { ScreenWrapperContainer } from '../containers/screenWrapper';

// Selectors
import { selectTheme } from '../selectors/theme';

// Utils
import { goBack } from '../router/navigation-service';
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';
import { spacing, typo } from '../theme';
import images from '../theme/images';

// Hooks
import { useScreen } from '../hooks/useScreen';

// Constants
import { ICONS } from '../constants/icons';
import { LIGHT_THEME } from '../constants/themes';
import { PLATFORM_IOS } from '../constants/platform';
import { WEBVIEW_SCREEN_WRAPPER_ID } from '../constants/tests';

const NavWrapper = styled.View`
  width: 100%;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background-color: ${({ $theme }) => $theme.colors.tabBackground};
  padding: ${(Platform.OS === PLATFORM_IOS ? Constants.statusBarHeight : 0) + spacing.base * 2}px ${spacing.base * 3}px
    ${spacing.base * 2}px;
`;

const ZbdLogo = styled.Image`
  width: 44px;
  height: 12px;
`;

const WebViewWrapper = styled.View`
  flex: 1;
  background-color: ${({ $theme }) => $theme.colors.walletBackground};
`;

const IndicatorWrapper = styled.View<{ $screenWidth: number; $screenHeight: number }>`
  flex: 1;
  position: absolute;
  top: 0;
  left: 0;
  justify-content: center;
  align-items: center;
  width: ${({ $screenWidth }) => $screenWidth}px;
  height: ${({ $screenHeight }) => $screenHeight - 200}px;
`;

const Title = styled.Text`
  font-size: ${typo.size.regular}px;
  font-family: ${typo.main.whyteBold};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

type Props = {
  route: Record<string, any>;
};

export const WebViewScreen = ({ route }: Props) => {
  const { screenWidth, screenHeight } = useScreen();
  const theme = useSelector(selectTheme);
  const [showBG, setShowBG] = useState(false);
  const { title, onMessage, onBackPress } = route.params;
  useAndroidBackButton();
  const webViewRef = useRef<WebView>();
  const [navigationStack, setNavigationStack] = useState([route?.params?.uri || '']);

  useEffect(() => {
    let interval;
    const { injectedJS } = route.params;

    if (injectedJS) {
      interval = setInterval(() => {
        if (webViewRef?.current) webViewRef?.current?.injectJavaScript?.(injectedJS);
      }, 2000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, []);

  const CustomNav = () => (
    <NavWrapper $theme={theme}>
      <TouchableOpacity onPress={handleGoBack}>
        <Icon name={ICONS.ARROW_LEFT} color={theme.colors.textPrimary} size={20} />
      </TouchableOpacity>
      {title ? (
        <Title>{title}</Title>
      ) : (
        <ZbdLogo resizeMode="contain" source={theme.type === LIGHT_THEME ? images.zbdDark : images.zbdLight} />
      )}
      <TouchableOpacity
        onPress={() => {
          onBackPress?.();
          goBack();
        }}
      >
        <Icon name={ICONS.CLOSE} color={theme.colors.textPrimary} size={20} />
      </TouchableOpacity>
    </NavWrapper>
  );

  return (
    <ScreenWrapperContainer testID={WEBVIEW_SCREEN_WRAPPER_ID}>
      <CustomNav />
      <WebViewWrapper $theme={theme}>
        <WebView
          ref={webViewRef}
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback
          startInLoadingState
          renderLoading={() => (
            <IndicatorWrapper $screenWidth={screenWidth} $screenHeight={screenHeight}>
              <ActivityIndicator size="large" />
            </IndicatorWrapper>
          )}
          allowsBackForwardNavigationGestures
          onLoad={() => setShowBG(true)}
          onMessage={onMessage}
          nestedScrollEnabled
          source={{
            uri: route?.params?.uri || 'https://zbd.gg',
          }}
          onNavigationStateChange={(navState) => {
            setNavigationStack((stack) => {
              if (navState.url !== stack[0]) {
                return [navState.url, ...stack];
              }

              return stack;
            });
          }}
          style={{
            flex: 1,
            ...(!showBG && {
              backgroundColor: 'transparent',
            }),
          }}
        />
      </WebViewWrapper>
    </ScreenWrapperContainer>
  );

  function handleGoBack() {
    if (navigationStack.length > 1) {
      webViewRef?.current?.goBack();
      setNavigationStack((stack) => stack.slice(1));
    } else {
      onBackPress?.();
      goBack();
    }
  }
};
