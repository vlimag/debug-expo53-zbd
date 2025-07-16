/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { useState, useEffect } from 'react';
import { WebView } from 'react-native-webview';
import styled from 'styled-components/native';

// Components
import { ScreenWrapperContainer } from '../../containers/screenWrapper';
import { AnimatedTouchable } from '../../components/animated-touchable';
import { Icon } from '../../components/icon';

// Constants
import { ICONS } from '../../constants/icons';
import { colors } from '../../theme';
import { ADGATE_WEBVIEW_SCREEN_WRAPPER_ID } from '../../constants/tests';

// Utils
import { goBack } from '../../router/navigation-service';

// Hooks
import { useAdgate } from '../../hooks/useAdgate';
import { useAndroidBackButton } from '../../hooks/useAndroidBackButton';

const Header = styled.View`
  position: relative;
  z-index: 2;
`;

const CloseButton = styled(AnimatedTouchable)`
  height: 26px;
  width: 26px;
  border-radius: 13px;
  background-color: ${colors.yellow3};
  position: absolute;
  z-index: 2;
  right: 10px;
  top: 10px;
  border: 1px solid black;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const AdgateWebviewScreen = () => {
  const { adgateHtml } = useAdgate();
  const [html, setHtml] = useState('');

  useAndroidBackButton();

  const loadAdgateHtml = async () => {
    try {
      const htmlContent = await adgateHtml();
      setHtml(htmlContent);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadAdgateHtml();
  }, []);

  return (
    <ScreenWrapperContainer>
      <Header testID={ADGATE_WEBVIEW_SCREEN_WRAPPER_ID}>
        <CloseButton onPress={goBack}>
          <Icon name={ICONS.CLOSE} size={14} />
        </CloseButton>
      </Header>
      <WebView
        style={{
          flex: 1,
        }}
        source={{ html }}
      />
    </ScreenWrapperContainer>
  );
};
