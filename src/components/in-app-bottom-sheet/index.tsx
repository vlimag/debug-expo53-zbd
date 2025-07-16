import styled from 'styled-components/native';
import { useSelector } from 'react-redux';
import { ActivityIndicator, View } from 'react-native';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { WebView } from 'react-native-webview';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import RBSheet from 'react-native-raw-bottom-sheet';

// Components
import { BrowserHandle } from './browser-handle';

// Constants
import { vars } from '../../theme';
import { IN_APP_BOTTOMSHEET_WRAPPER_ID } from '../../constants/tests';

// Actions
import { clearBottomSheet } from '../../actions/in-app-bottom-sheet';

// Selectors
import { selectInAppBottomSheet } from '../../selectors/in-app-bottom-sheet';
import { selectTheme } from '../../selectors/theme';

// Utils
import { closeBottomSheet, inAppBottomSheetRef, setTopLevelBottomSheet } from '../../utils/in-app-bottom-sheet';

// Hooks
import { useAppDispatch } from '../../hooks/redux';
import { useScreen } from '../../hooks/useScreen';

const StandardView = styled.View`
  width: 100%;
  align-items: center;
`;

const InnerWrapper = styled.View`
  width: 100%;
`;

const Overlay = styled(Animated.View)<{ $screenWidth: number; $screenHeight: number }>`
  top: 0;
  left: 0;
  width: ${({ $screenWidth }) => $screenWidth}px;
  position: absolute;
  background-color: rgba(0, 0, 0, 0.8);
  height: ${({ $screenHeight }) => $screenHeight}px;
`;

const InnerOverlay = styled.TouchableOpacity`
  flex: 1;
`;

const BottomSheetBackground = styled.View`
  background-color: ${({ $theme }) => $theme.colors.bottomSheetBackgroundColor};
  border-radius: ${vars.borderRadius * 2.5}px;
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

export const InAppBottomSheetComponent = () => {
  const { screenWidth, screenHeight } = useScreen();
  const dispatch = useAppDispatch();
  const theme = useSelector(selectTheme);
  const inAppBottomSheet = useSelector(selectInAppBottomSheet);
  const webViewRef = useRef<WebView>();
  const actualSource = useRef<string>(inAppBottomSheet.webpage);
  const [overlay, setOverlay] = useState<boolean>(false);
  useEffect(() => {
    if (inAppBottomSheet.webpage || inAppBottomSheet.component) {
      setOverlay(true);
      inAppBottomSheetRef?.open?.();
    } else {
      closeBottomSheet();
    }

    let interval;

    if (inAppBottomSheet.injectedJS) {
      interval = setInterval(() => {
        if (inAppBottomSheet.webpage) {
          inAppBottomSheet.injectedJS && webViewRef?.current?.injectJavaScript?.(inAppBottomSheet.injectedJS);
        }
      }, 500);
    }

    return () => interval && clearInterval(interval);
  }, [inAppBottomSheet]);

  const handleOverlay = useCallback(
    () =>
      overlay && (
        <Overlay $screenWidth={screenWidth} $screenHeight={screenHeight} entering={FadeIn} exiting={FadeOut}>
          <InnerOverlay onPress={clear} />
        </Overlay>
      ),
    [overlay]
  );

  const handleBottomSheet = useCallback(
    () => (
      <RBSheet
        ref={setTopLevelBottomSheet}
        useNativeDriver={false}
        draggable
        dragOnContent={!!inAppBottomSheet.draggableContent}
        onClose={clear}
        customStyles={{
          wrapper: {
            backgroundColor: 'transparent',
          },
          container: !inAppBottomSheet.draggableContent
            ? {
                backgroundColor: theme.colors.bottomSheetBackgroundColor,
                borderTopLeftRadius: vars.borderRadius * 2.5,
                borderTopRightRadius: vars.borderRadius * 2.5,
              }
            : {
                backgroundColor: 'transparent',
              },
          draggableIcon: inAppBottomSheet.draggableContent
            ? {
                display: 'none',
              }
            : {},
        }}
        customModalProps={{
          animationType: 'slide',
          statusBarTranslucent: true,
        }}
        customAvoidingViewProps={{
          enabled: false,
        }}
        height={inAppBottomSheet.customHeight}
      >
        <StandardView testID={IN_APP_BOTTOMSHEET_WRAPPER_ID}>
          <InnerWrapper>
            {inAppBottomSheet.webpage ? (
              <>
                <BrowserHandle
                  url={inAppBottomSheet.webpage}
                  handleClosePress={clear}
                  theme={theme}
                  isShareButtonVisible={inAppBottomSheet.isShareButtonVisible}
                  title={inAppBottomSheet.displayTitle ? inAppBottomSheet.displayTitle : 'In App Browser'}
                />
                <WebViewWrapper $theme={theme}>
                  <WebView
                    style={{
                      flex: 1,
                      backgroundColor: 'transparent',
                    }}
                    startInLoadingState
                    renderLoading={() => (
                      <IndicatorWrapper $screenWidth={screenWidth} $screenHeight={screenHeight}>
                        <ActivityIndicator size="large" />
                      </IndicatorWrapper>
                    )}
                    onMessage={inAppBottomSheet.onMessage}
                    allowsBackForwardNavigationGestures
                    ref={webViewRef}
                    nestedScrollEnabled
                    source={{
                      uri: inAppBottomSheet.webpage,
                    }}
                    onNavigationStateChange={(navState) => {
                      if (actualSource.current?.startsWith('https://zeb.gg/')) {
                        actualSource.current = navState.url;
                      }
                    }}
                  />
                </WebViewWrapper>
              </>
            ) : (
              <>
                {(!!inAppBottomSheet.draggableContent &&
                  inAppBottomSheet?.customTopHandler?.({
                    theme,
                  })) ??
                  null}
                <BottomSheetBackground $theme={theme}>{inAppBottomSheet?.component?.() || null}</BottomSheetBackground>
              </>
            )}
          </InnerWrapper>
        </StandardView>
      </RBSheet>
    ),
    [inAppBottomSheet, webViewRef, actualSource, theme]
  );
  return (
    (inAppBottomSheet.component || inAppBottomSheet.webpage) && (
      <>
        <View style={{ flex: 1, position: 'absolute' }}>
          {handleOverlay()}
          {handleBottomSheet()}
        </View>
      </>
    )
  );

  function clear() {
    inAppBottomSheet.customClear?.();
    setOverlay(false);
    dispatch(clearBottomSheet());
  }
};
