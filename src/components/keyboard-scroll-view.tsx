/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import React, { memo } from 'react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { ViewStyle } from 'react-native';

export type KeyboardScrollProps = {
  extraHeight?: number;
  enableOnAndroid?: boolean;
  children: React.ReactNode;
  scrollEnabled?: boolean;
  contentContainerStyle?: ViewStyle | ViewStyle[];
  bounces?: boolean;
  keyboardShouldPersistTaps?: 'always' | 'never' | 'handled';
};

export const KeyboardScrollView = memo(
  ({
    extraHeight = 155,
    enableOnAndroid = true,
    contentContainerStyle,
    scrollEnabled = true,
    children,
    ...rest
  }: KeyboardScrollProps) => {
    return (
      <KeyboardAwareScrollView
        {...rest}
        scrollEnabled={scrollEnabled}
        contentContainerStyle={contentContainerStyle}
        extraHeight={extraHeight}
        enableOnAndroid={enableOnAndroid}
      >
        {children}
      </KeyboardAwareScrollView>
    );
  }
);
