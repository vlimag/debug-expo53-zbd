/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useState, useEffect } from 'react';
import { ActivityIndicator, Platform, Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import styled from 'styled-components/native';
import { useBanxaOrder } from '../../hooks/query/useBanxaOrder';

// Components
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { AnimatedTouchable } from '../../components/animated-touchable';
import { Icon } from '../../components/icon';

// Constants
import { ICONS } from '../../constants/icons';
import { colors } from '../../theme';
import { BANXA_CHECKOUT_SCREEN_WRAPPER_ID } from '../../constants/tests';
import { PLATFORM_IOS } from '../../constants/platform';

// Utils
import { goBack } from '../../router/navigation-service';

// Hooks
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';

const Header = styled.View`
  position: relative;
  z-index: 2;
`;

const CloseButton = styled(AnimatedTouchable)`
  height: 26px;
  width: 26px;
  border-radius: 13px;
  background-color: ${colors.lime};
  position: absolute;
  z-index: 2;
  right: 10px;
  top: 10px;
  border: 1px solid black;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const LoadingWrapper = styled.View`
  height: 100%;
  justify-content: center;
  align-items: center;
  background-color: ${colors.dark};
`;

const TopPadding = styled.View`
  padding-top: ${Platform.OS === PLATFORM_IOS ? 50 : 0}px;
`;

export const BuyBitcoinBanxaCheckout = ({ route }: { route: Record<string, any> }) => {
  const { fiatValue } = route.params;
  const [loading, setLoading] = useState(false);
  const { postOrder, data } = useBanxaOrder(fiatValue);
  useAndroidBackButton();

  const loadBanxa = async () => {
    try {
      setLoading(true);
      postOrder();
    } catch (error) {
      console.error(error);
    } finally {
      // set loading false after 2 seconds in case of onLoadEnd will not do that
      setTimeout(() => setLoading(false), 2000);
    }
  };

  useEffect(() => {
    if (data?.checkoutUrl && Platform.OS !== PLATFORM_IOS) {
      Linking.openURL(data.checkoutUrl);
      goBack();
    }
  }, [data?.checkoutUrl]);

  useEffect(() => {
    loadBanxa();
  }, []);

  if (Platform.OS !== PLATFORM_IOS) {
    return (
      <ScreenWrapperContainer testID={BANXA_CHECKOUT_SCREEN_WRAPPER_ID}>
        <TopPadding />
        <Header>
          <CloseButton onPress={goBack}>
            <Icon name={ICONS.CLOSE} color={colors.white} size={14} />
          </CloseButton>
        </Header>
        <LoadingWrapper>
          <ActivityIndicator color={colors.lime} size={32} />
        </LoadingWrapper>
      </ScreenWrapperContainer>
    );
  }

  return (
    <ScreenWrapperContainer testID={BANXA_CHECKOUT_SCREEN_WRAPPER_ID}>
      <TopPadding />
      <Header>
        <CloseButton onPress={goBack}>
          <Icon name={ICONS.CLOSE} color={colors.white} size={14} />
        </CloseButton>
      </Header>
      <>
        {loading ||
          (!data?.checkoutUrl && (
            <LoadingWrapper>
              <ActivityIndicator color={colors.lime} size={32} />
            </LoadingWrapper>
          ))}
        <WebView
          style={loading ? { display: 'none', height: 0 } : { flex: 1 }}
          source={{ uri: data?.checkoutUrl }}
          allowsInlineMediaPlayback
          enableApplePay
          mediaPlaybackRequiresUserAction={false}
          onLoad={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            setLoading(nativeEvent.loading || (Platform.OS !== PLATFORM_IOS && !nativeEvent.canGoBack));
          }}
        />
      </>
    </ScreenWrapperContainer>
  );
};
