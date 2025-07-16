/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React from 'react';
import styled from 'styled-components/native';
import WebView from 'react-native-webview';
import { useTheme } from 'styled-components';

// Hooks
import { useAndroidBackButton } from '../hooks/useAndroidBackButton';

// Components
import { NavBarContainer } from '../containers/nav-bar';
import { ScreenWrapperContainer } from '../containers/screenWrapper';
import { TopPadding } from '../components/atoms/top-padding';

// Constants
import { spacing } from '../theme';
import { ICONS } from '../constants/icons';
import { CURRENCIES_SCREEN_WRAPPER_ID } from '../constants/tests';

// Utils
import { goBack } from '../router/navigation-service';

const Wrapper = styled.View`
  flex: 1;
  padding: ${spacing.base * 2}px;
`;

export const LegalDisclosureScreen = ({ route }: { route: { params: { disclosure: { copy: string } } } }) => {
  const { params } = route;
  const { disclosure } = params || {};
  const theme = useTheme();
  useAndroidBackButton();

  return (
    <ScreenWrapperContainer testID={CURRENCIES_SCREEN_WRAPPER_ID}>
      <NavBarContainer
        leftIconOnPress={goBack}
        title="Legal Disclosures"
        leftIconName={ICONS.ARROW_LEFT}
        customIOSBackAction={goBack}
      />
      <TopPadding />
      <Wrapper>
        <WebView
          style={{
            flex: 1,
            backgroundColor: 'transparent',
          }}
          source={{
            html: `
        <html>
        <head>
        <meta name="viewport" content="width=375, initial-scale=1"> 
        </head>
        <body style="color: ${theme.colors.textPrimary} !important; padding-right: 2rem !important;font-family: 'Arial', sans-serif;">
          ${disclosure.copy}
        </body>
        </html>
        `,
          }}
        />
      </Wrapper>
    </ScreenWrapperContainer>
  );
};
