/**
 * Copyright (c) Zebedee, Inc. and its affiliates.
 *
 * ZEBEDEE Wallet can not be copied and/or distributed without the express
 * permission of Zebedee, Inc. and its affiliates.
 */
import { StyleSheet, Text } from 'react-native';
import React from 'react';
import { withTheme } from '../containers/with-theme';
import { colors, spacing, typo } from '../theme';

type Props = {
  theme: Record<string, any>;
  message: string;
  isVisible: boolean;
};
const styles = StyleSheet.create({
  inputText: {
    fontSize: 12,
    color: colors.red,
    textAlign: 'center',
    paddingTop: 0.75 * spacing.base,
    paddingBottom: 0.25 * spacing.base,
    paddingHorizontal: 4 * spacing.base,
    letterSpacing: typo.letterSpacing.loose,
  },
});

const InputMessageComponent = ({ isVisible, message, theme }: Props) =>
  isVisible ? (
    <Text
      style={[
        styles.inputText,
        {
          color: theme.colors.textInputErrorMessage,
        },
      ]}
    >
      {message}
    </Text>
  ) : null;

export const InputMessage: any = withTheme(InputMessageComponent);
